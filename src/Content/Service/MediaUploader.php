<?php

declare(strict_types=1);

namespace App\Content\Service;

use App\Content\Entity\Media;
use App\Content\Repository\MediaRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\HttpFoundation\File\Exception\FileException;
use Symfony\Component\HttpFoundation\File\UploadedFile;

/**
 * Upload d'image pour la médiathèque — validation MIME réelle via finfo,
 * taille max 10 Mo, extensions whitelistées (JPG/PNG/WebP/AVIF),
 * filename aléatoire unique, extraction dimensions pour images.
 *
 * SVG non supporté en itération 1 (risque XSS sans sanitization).
 */
final class MediaUploader
{
    public const MAX_SIZE_BYTES = 10 * 1024 * 1024;

    /** @var array<string, list<string>> */
    public const ALLOWED = [
        'image/jpeg' => ['jpg', 'jpeg'],
        'image/png' => ['png'],
        'image/webp' => ['webp'],
        'image/avif' => ['avif'],
    ];

    public function __construct(
        private readonly EntityManagerInterface $em,
        private readonly MediaRepository $repository,
        private readonly string $uploadDir,
    ) {
    }

    /**
     * @throws FileException si le fichier est invalide (taille, MIME, lecture)
     */
    public function upload(UploadedFile $file, ?string $uploadedBy = null): Media
    {
        if (!$file->isValid()) {
            throw new FileException('Upload invalide : '.$file->getErrorMessage());
        }

        if ($file->getSize() > self::MAX_SIZE_BYTES) {
            throw new FileException(sprintf('Fichier trop volumineux (max %d Mo).', self::MAX_SIZE_BYTES / 1024 / 1024));
        }

        // MIME réel via finfo (ne pas faire confiance au Content-Type client)
        $realMime = $this->detectRealMimeType($file->getPathname());
        if (!isset(self::ALLOWED[$realMime])) {
            throw new FileException(sprintf('Format non autorisé (%s). Formats acceptés : JPG, PNG, WebP, AVIF.', $realMime));
        }

        $extension = $this->pickExtension($realMime, $file);
        $filename = bin2hex(random_bytes(12)).'.'.$extension;

        // Collision improbable mais on garantit l'unicité
        while ($this->repository->findOneBy(['filename' => $filename]) !== null) {
            $filename = bin2hex(random_bytes(12)).'.'.$extension;
        }

        if (!is_dir($this->uploadDir) && !mkdir($this->uploadDir, 0755, true) && !is_dir($this->uploadDir)) {
            throw new FileException(sprintf('Impossible de créer le dossier %s', $this->uploadDir));
        }

        $size = (int) $file->getSize();
        $dimensions = $this->extractDimensions($file->getPathname());

        $file->move($this->uploadDir, $filename);

        $media = new Media(
            filename: $filename,
            originalName: $file->getClientOriginalName() !== '' ? $file->getClientOriginalName() : $filename,
            mimeType: $realMime,
            extension: $extension,
            sizeBytes: $size,
            width: $dimensions[0] ?? null,
            height: $dimensions[1] ?? null,
            uploadedBy: $uploadedBy,
        );

        $this->em->persist($media);
        $this->em->flush();

        return $media;
    }

    private function detectRealMimeType(string $path): string
    {
        $finfo = new \finfo(\FILEINFO_MIME_TYPE);
        $mime = $finfo->file($path);

        return is_string($mime) ? $mime : 'application/octet-stream';
    }

    private function pickExtension(string $mime, UploadedFile $file): string
    {
        $allowed = self::ALLOWED[$mime] ?? [];
        $clientExt = strtolower($file->getClientOriginalExtension());

        if ($clientExt !== '' && in_array($clientExt, $allowed, true)) {
            return $clientExt;
        }

        return $allowed[0] ?? 'bin';
    }

    /**
     * @return array{0: int, 1: int}|null
     */
    private function extractDimensions(string $path): ?array
    {
        $info = @getimagesize($path);
        if ($info === false) {
            return null;
        }

        return [(int) $info[0], (int) $info[1]];
    }
}

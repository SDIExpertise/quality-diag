<?php

declare(strict_types=1);

namespace App\Backoffice\Controller;

use App\Content\Entity\Media;
use App\Content\Repository\MediaRepository;
use App\Content\Service\MediaUploader;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\File\Exception\FileException;
use Symfony\Component\HttpFoundation\File\UploadedFile;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Csrf\CsrfTokenManagerInterface;
use Symfony\Component\Security\Http\Attribute\IsGranted;
use Symfony\Component\Uid\Ulid;

#[Route('/admin/cms/media', name: 'cms_media_')]
#[IsGranted('ROLE_EDITOR')]
final class MediaController extends AbstractController
{
    private const PER_PAGE = 48;

    public function __construct(
        private readonly MediaRepository $repository,
        private readonly MediaUploader $uploader,
        private readonly EntityManagerInterface $em,
        private readonly CsrfTokenManagerInterface $csrfTokenManager,
        private readonly string $uploadDir,
    ) {
    }

    #[Route('', name: 'list', methods: ['GET'])]
    public function list(Request $request): Response
    {
        $search = $request->query->getString('q', '');
        $format = $request->query->getString('format', '');
        $page = max(1, $request->query->getInt('page', 1));

        $result = $this->repository->search(
            search: $search !== '' ? $search : null,
            format: $format !== '' ? $format : null,
            page: $page,
            perPage: self::PER_PAGE,
        );

        return $this->render('backoffice/cms/media_list.html.twig', [
            'media' => $result['items'],
            'total' => $result['total'],
            'page' => $page,
            'pages' => max(1, (int) ceil($result['total'] / self::PER_PAGE)),
            'search' => $search,
            'currentFormat' => $format,
            'formats' => ['jpg', 'png', 'webp', 'avif'],
            'csrf_upload' => $this->csrfTokenManager->getToken('cms_media_upload')->getValue(),
            'csrf_edit' => $this->csrfTokenManager->getToken('cms_media_edit')->getValue(),
        ]);
    }

    #[Route('/picker.json', name: 'picker', methods: ['GET'])]
    public function picker(Request $request): JsonResponse
    {
        $search = $request->query->getString('q', '');
        $format = $request->query->getString('format', '');
        $page = max(1, $request->query->getInt('page', 1));
        $perPage = min(60, max(12, $request->query->getInt('perPage', 24)));

        $result = $this->repository->search(
            search: $search !== '' ? $search : null,
            format: $format !== '' ? $format : null,
            page: $page,
            perPage: $perPage,
        );

        $items = array_map(static fn (Media $m) => [
            'id' => (string) $m->id(),
            'url' => $m->url(),
            'originalName' => $m->originalName(),
            'altText' => $m->altText(),
            'caption' => $m->caption(),
            'credit' => $m->credit(),
            'width' => $m->width(),
            'height' => $m->height(),
            'extension' => $m->extension(),
            'sizeBytes' => $m->sizeBytes(),
        ], $result['items']);

        return $this->json([
            'items' => $items,
            'total' => $result['total'],
            'page' => $page,
            'pages' => max(1, (int) ceil($result['total'] / $perPage)),
        ]);
    }

    #[Route('/upload', name: 'upload', methods: ['POST'])]
    public function upload(Request $request): JsonResponse
    {
        if (!$this->isCsrfTokenValid('cms_media_upload', $request->request->getString('_token') ?: ($request->headers->get('X-CSRF-Token') ?? ''))) {
            return $this->json(['success' => 0, 'error' => 'Token invalide.'], Response::HTTP_FORBIDDEN);
        }

        /** @var UploadedFile|null $file */
        $file = $request->files->get('file') ?? $request->files->get('image');
        if (!$file instanceof UploadedFile) {
            return $this->json(['success' => 0, 'error' => 'Aucun fichier reçu.'], Response::HTTP_BAD_REQUEST);
        }

        try {
            $media = $this->uploader->upload($file, $this->getUser()?->getUserIdentifier());
        } catch (FileException $e) {
            return $this->json(['success' => 0, 'error' => $e->getMessage()], Response::HTTP_BAD_REQUEST);
        }

        return $this->json([
            'success' => 1,
            'id' => (string) $media->id(),
            'file' => ['url' => $media->url()],
            'url' => $media->url(),
            'originalName' => $media->originalName(),
            'width' => $media->width(),
            'height' => $media->height(),
        ]);
    }

    #[Route('/{id}/edit', name: 'edit', methods: ['POST'])]
    public function editMetadata(string $id, Request $request): JsonResponse
    {
        if (!$this->isCsrfTokenValid('cms_media_edit', $request->headers->get('X-CSRF-Token') ?? '')) {
            return $this->json(['error' => 'Token invalide.'], Response::HTTP_FORBIDDEN);
        }

        try {
            $ulid = Ulid::fromString($id);
        } catch (\InvalidArgumentException) {
            return $this->json(['error' => 'Identifiant invalide.'], Response::HTTP_NOT_FOUND);
        }

        $media = $this->repository->find($ulid);
        if (!$media instanceof Media) {
            return $this->json(['error' => 'Média introuvable.'], Response::HTTP_NOT_FOUND);
        }

        $data = json_decode($request->getContent(), true);
        if (!is_array($data)) {
            return $this->json(['error' => 'Payload invalide.'], Response::HTTP_BAD_REQUEST);
        }

        if (array_key_exists('altText', $data)) {
            $media->setAltText($data['altText'] !== '' ? (string) $data['altText'] : null);
        }
        if (array_key_exists('caption', $data)) {
            $media->setCaption($data['caption'] !== '' ? (string) $data['caption'] : null);
        }
        if (array_key_exists('credit', $data)) {
            $media->setCredit($data['credit'] !== '' ? (string) $data['credit'] : null);
        }

        $this->em->flush();

        return $this->json(['ok' => true]);
    }

    #[Route('/{id}/delete', name: 'delete', methods: ['POST'])]
    #[IsGranted('ROLE_CHIEF_EDITOR')]
    public function delete(string $id, Request $request): Response
    {
        if (!$this->isCsrfTokenValid('cms_media_edit', $request->request->getString('_token'))) {
            throw $this->createAccessDeniedException('Token invalide.');
        }

        try {
            $ulid = Ulid::fromString($id);
        } catch (\InvalidArgumentException) {
            throw $this->createNotFoundException('Média introuvable.');
        }

        $media = $this->repository->find($ulid);
        if (!$media instanceof Media) {
            throw $this->createNotFoundException('Média introuvable.');
        }

        $refs = $this->repository->countReferencesInPublishedArticles($media->url());
        if ($refs > 0) {
            $this->addFlash('danger', sprintf('Impossible de supprimer : utilisé par %d article(s) publié(s).', $refs));

            return $this->redirectToRoute('cms_media_list');
        }

        $filePath = $this->uploadDir.'/'.$media->filename();
        if (is_file($filePath)) {
            @unlink($filePath);
        }

        $this->em->remove($media);
        $this->em->flush();

        $this->addFlash('success', 'Média supprimé.');

        return $this->redirectToRoute('cms_media_list');
    }
}

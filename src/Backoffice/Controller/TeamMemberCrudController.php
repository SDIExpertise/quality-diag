<?php

declare(strict_types=1);

namespace App\Backoffice\Controller;

use App\Content\Entity\TeamMember;
use EasyCorp\Bundle\EasyAdminBundle\Config\Crud;
use EasyCorp\Bundle\EasyAdminBundle\Controller\AbstractCrudController;
use EasyCorp\Bundle\EasyAdminBundle\Field\ArrayField;
use EasyCorp\Bundle\EasyAdminBundle\Field\BooleanField;
use EasyCorp\Bundle\EasyAdminBundle\Field\ChoiceField;
use EasyCorp\Bundle\EasyAdminBundle\Field\FormField;
use EasyCorp\Bundle\EasyAdminBundle\Field\ImageField;
use EasyCorp\Bundle\EasyAdminBundle\Field\IntegerField;
use EasyCorp\Bundle\EasyAdminBundle\Field\SlugField;
use EasyCorp\Bundle\EasyAdminBundle\Field\TextareaField;
use EasyCorp\Bundle\EasyAdminBundle\Field\TextField;
use EasyCorp\Bundle\EasyAdminBundle\Field\UrlField;
use Symfony\Component\Security\Http\Attribute\IsGranted;

/**
 * Gestion BO des membres de l'équipe (E-E-A-T + certifications vérifiables COFRAC).
 */
#[IsGranted('ROLE_EDITOR')]
final class TeamMemberCrudController extends AbstractCrudController
{
    public static function getEntityFqcn(): string
    {
        return TeamMember::class;
    }

    public function configureCrud(Crud $crud): Crud
    {
        return $crud
            ->setEntityLabelInSingular("Membre de l'équipe")
            ->setEntityLabelInPlural('Équipe & Certifications')
            ->setDefaultSort(['position' => 'ASC', 'fullName' => 'ASC'])
            ->setSearchFields(['fullName', 'role', 'slug']);
    }

    public function configureFields(string $pageName): iterable
    {
        yield FormField::addTab('Identité & Profil E-E-A-T');
        yield IntegerField::new('position', 'Ordre')->setColumns(2);
        yield TextField::new('fullName', 'Nom complet')->setColumns(5);
        yield SlugField::new('slug', 'Slug URL (/equipe/...)')
            ->setTargetFieldName('fullName')
            ->setColumns(5)
            ->hideOnIndex();
        yield TextField::new('role', 'Poste / Fonction')->setColumns(6);
        yield ChoiceField::new('department', 'Pôle')
            ->setChoices(array_flip(TeamMember::DEPARTMENT_LABELS))
            ->setColumns(6);
        yield ImageField::new('photo', 'Photo')
            ->setBasePath('/uploads/team')
            ->setUploadDir('public/uploads/team')
            ->setUploadedFileNamePattern('[slug]-[timestamp].[extension]')
            ->setRequired(false);
        yield TextareaField::new('missionQuote', 'Citation mission (encart profil)')
            ->hideOnIndex();
        yield TextareaField::new('bio', 'Biographie détaillée')
            ->hideOnIndex();
        yield ArrayField::new('expertises', 'Expertises / Tags SEO')
            ->hideOnIndex();
        yield IntegerField::new('joinedYear', "Chez Quality'Diag depuis (année)")
            ->hideOnIndex();
        yield TextField::new('education', 'Formation / Accréditation')
            ->hideOnIndex();
        yield UrlField::new('linkedinUrl', 'Lien LinkedIn')
            ->hideOnIndex();
        yield TextField::new('email', 'Email public (optionnel)')
            ->hideOnIndex();

        yield FormField::addTab('Certifications COFRAC');
        yield BooleanField::new('isCertified', 'Certifié COFRAC');
        yield UrlField::new('ministryDirectoryUrl', 'Lien Annuaire officiel du Ministère')
            ->setHelp('Ex : https://diagnostiqueurs.din.developpement-durable.gouv.fr/diagnostiqueurs/...')
            ->hideOnIndex();
        yield TextareaField::new('certificationsText', 'Certifications détaillées (1 par ligne)')
            ->setHelp('Format : Domaine | N° certificat | Organisme certificateur | Date de validité (ex : Amiante sans mention | N° 3664 | DEKRA Certification | Valide jusqu’au 23 mars 2033)')
            ->setNumOfRows(8)
            ->hideOnIndex();

        yield FormField::addTab('Publication');
        yield BooleanField::new('showOnHome', 'Carousel Home');
        yield BooleanField::new('active', 'Actif');
    }
}

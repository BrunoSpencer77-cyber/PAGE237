import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Cookie,
  CreditCard,
  FileText,
  LockKeyhole,
  Mail,
} from 'lucide-react';

type LegalSection = {
  id: string;
  title: string;
  content: React.ReactNode;
};

const updatedAt = '30 novembre 2026';
const supportEmail = 'page237cm@gmail.com';
const supportPhone = '+237 698 39 35 07';

const LegalViewButton: React.FC<{ view: string; children: React.ReactNode }> = ({ view, children }) => {
  const { setActiveView } = useApp();
  return <button className="font-bold text-[#005C3E] underline underline-offset-4" onClick={() => setActiveView(view)}>{children}</button>;
};

const officialSources = [
  {
    label: 'Loi n° 2024/017 du 23 décembre 2024 relative à la protection des données à caractère personnel au Cameroun',
    href: 'https://www.prc.cm/files/9b/df/2c/e818fedc7d5568778f884ea2886bea7d.pdf',
  },
  {
    label: 'Texte officiel de la Présidence citant les lois camerounaises sur le commerce électronique et la protection du consommateur',
    href: 'https://www.prc.cm/files/06/04/3d/f233619d8499f0d70ffb54fe2c406524.pdf',
  },
];

const ExternalLink: React.FC<{ href: string; children: React.ReactNode }> = ({ href, children }) => (
  <a href={href} target="_blank" rel="noreferrer" className="inline-flex items-start gap-1 text-[#005C3E] underline decoration-[#005C3E]/30 underline-offset-4 hover:decoration-[#005C3E]">
    <span>{children}</span>
    <ArrowUpRight aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
  </a>
);

const PublisherDetails: React.FC = () => (
  <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 sm:p-6">
    <div className="flex gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-amber-700 shadow-sm">
        <FileText className="h-5 w-5" aria-hidden="true" />
      </div>
      <div>
        <h3 className="font-bold text-slate-900">Informations de l’exploitant</h3>
        <p className="mt-1 text-sm leading-6 text-slate-700">
          La plateforme est publiée sous le nom PAGE_237. Avant l’ouverture commerciale, l’exploitant doit compléter ici sa dénomination juridique, son adresse de siège et ses références d’immatriculation (RCCM/NIU), qui ne figurent pas dans les informations du projet fournies à ce jour.
        </p>
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
          <a className="inline-flex items-center gap-2 font-semibold text-[#005C3E] hover:underline" href={`mailto:${supportEmail}`}>
            <Mail className="h-4 w-4" aria-hidden="true" /> {supportEmail}
          </a>
          <a className="font-semibold text-[#005C3E] hover:underline" href="tel:+237698393507">{supportPhone}</a>
        </div>
      </div>
    </div>
  </div>
);

const LegalLayout: React.FC<{
  icon: React.ElementType;
  label: string;
  title: string;
  description: string;
  sections: LegalSection[];
  children?: React.ReactNode;
}> = ({ icon: Icon, label, title, description, sections, children }) => {
  const { setActiveView } = useApp();

  return (
    <div className="min-h-screen bg-[#f5f7f5] pb-16">
      <header className="relative overflow-hidden bg-[#03261A] text-white">
        <div className="pointer-events-none absolute -right-24 -top-32 h-80 w-80 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-8 -top-16 h-52 w-52 rounded-full border border-[#E5A910]/20" />
        <div className="relative mx-auto max-w-7xl px-4 pb-10 pt-8 sm:px-6 sm:pb-14 lg:px-8">
          <button
            onClick={() => setActiveView('home')}
            className="mb-10 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold text-white/85 transition hover:border-white/35 hover:bg-white/10 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Retour à l’accueil
          </button>
          <div className="max-w-3xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#E5A910]/30 bg-[#E5A910]/10 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.12em] text-[#F2C84B]">
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              {label}
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">{title}</h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-emerald-50/75 sm:text-base">{description}</p>
            <p className="mt-5 text-xs font-medium text-emerald-100/55">Version du {updatedAt}</p>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-7 px-4 pt-8 sm:px-6 lg:grid-cols-[250px_minmax(0,1fr)] lg:px-8 lg:pt-10">
        <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:sticky lg:top-6">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-slate-400">Dans cette page</p>
          <nav aria-label="Sommaire du document" className="mt-3 space-y-1">
            {sections.map((section, index) => (
              <a key={section.id} href={`#${section.id}`} className="flex gap-3 rounded-lg px-2.5 py-2 text-sm leading-5 text-slate-600 transition hover:bg-emerald-50 hover:text-[#005C3E]">
                <span className="font-bold tabular-nums text-slate-400">{String(index + 1).padStart(2, '0')}</span>
                <span>{section.title}</span>
              </a>
            ))}
          </nav>
          <div className="mt-5 border-t border-slate-100 pt-4">
            <p className="mb-2 text-[11px] font-extrabold uppercase tracking-[0.14em] text-slate-400">Autres documents</p>
            <div className="flex flex-wrap gap-2">
              {[
                ['terms', 'CGU'], ['sales-terms', 'CGV'], ['privacy', 'Confidentialité'], ['cookies', 'Cookies'],
              ].map(([view, text]) => (
                <button key={view} onClick={() => setActiveView(view)} className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 transition hover:border-[#005C3E] hover:text-[#005C3E]">
                  {text}
                </button>
              ))}
            </div>
          </div>
        </aside>

        <article className="min-w-0 rounded-2xl border border-slate-200 bg-white px-5 shadow-sm sm:px-8">
          {children}
          {sections.map((section, index) => (
            <section id={section.id} key={section.id} className="scroll-mt-6 border-b border-slate-100 py-7 last:border-0 sm:py-9">
              <div className="flex gap-4">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-xs font-extrabold text-[#005C3E]">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl">{section.title}</h2>
                  <div className="mt-3 space-y-3 text-sm leading-7 text-slate-600">{section.content}</div>
                </div>
              </div>
            </section>
          ))}
          <div className="border-t border-slate-100 py-6 text-xs leading-6 text-slate-500">
            Questions sur ce document ? <a className="font-bold text-[#005C3E] hover:underline" href={`mailto:${supportEmail}`}>{supportEmail}</a>
          </div>
        </article>
      </div>
    </div>
  );
};

export const TermsPage: React.FC = () => {
  const sections: LegalSection[] = [
    {
      id: 'objet', title: 'Objet et rôle de PAGE_237', content: <>
        <p>PAGE_237 est une plateforme d’annuaire et de mise en relation entre visiteurs, clients et professionnels établis au Cameroun. Elle permet notamment de consulter des fiches, de découvrir des offres et, selon les fonctions effectivement activées, d’entrer en contact, d’envoyer une demande ou de proposer une réservation.</p>
        <p>PAGE_237 n’est pas, sauf indication expresse lors d’une commande, le fournisseur des prestations professionnelles publiées. Le contrat de prestation est conclu directement entre le client et le professionnel concerné.</p>
      </>,
    },
    {
      id: 'acces', title: 'Accès, compte et sécurité', content: <>
        <p>La consultation publique est accessible sans compte. Certaines fonctions nécessitent une inscription et une authentification. L’utilisateur doit fournir des coordonnées exactes, garder ses moyens d’accès confidentiels et signaler rapidement tout accès qu’il ne reconnaît pas.</p>
        <p>L’utilisateur est responsable des actions réalisées depuis son compte, sous réserve des règles impératives applicables et des mesures de sécurité mises en place par PAGE_237.</p>
      </>,
    },
    {
      id: 'professionnels', title: 'Engagements des professionnels', content: <>
        <p>Le professionnel est responsable de l’exactitude et de l’actualité de sa fiche, de ses prix, de ses disponibilités, de ses qualifications et de toute offre publiée. Il doit disposer des autorisations nécessaires à son activité et répondre directement des prestations qu’il fournit.</p>
        <p>Un badge ou une vérification de dossier indique uniquement qu’un contrôle annoncé a été effectué. Il ne constitue ni une garantie de résultat, ni une recommandation, ni une assurance de solvabilité ou de qualité de chaque prestation.</p>
      </>,
    },
    {
      id: 'contenus', title: 'Contenus et comportements interdits', content: <>
        <p>Les utilisateurs conservent les droits qu’ils détiennent sur leurs contenus. Ils autorisent PAGE_237 à les héberger, reproduire et afficher dans la mesure nécessaire au fonctionnement, à la promotion et à la sécurité du service.</p>
        <p>Sont interdits les contenus illicites, trompeurs, diffamatoires, frauduleux, portant atteinte aux droits d’autrui, ainsi que le contournement des dispositifs de sécurité ou l’usage abusif des coordonnées d’autres personnes. Un contenu peut être masqué ou retiré en cas de signalement sérieux ou de violation des présentes conditions.</p>
      </>,
    },
    {
      id: 'disponibilite', title: 'Disponibilité et évolution du service', content: <>
        <p>PAGE_237 s’efforce de maintenir le service accessible et peut le faire évoluer pour des raisons techniques, de sécurité ou de fonctionnement. Une interruption temporaire peut survenir, notamment lors d’une maintenance ou d’un incident réseau.</p>
        <p>Les informations publiées par les professionnels sont fournies sous leur responsabilité. Les utilisateurs doivent confirmer directement avec eux les prix, la disponibilité, les délais et les modalités avant tout engagement.</p>
      </>,
    },
    {
      id: 'donnees', title: 'Données personnelles', content: <>
        <p>Le traitement des données est décrit dans la <LegalViewButton view="privacy">Politique de confidentialité</LegalViewButton>. Elle explique également les moyens de demander l’accès, la correction ou la suppression des données.</p>
        <p>Les règles relatives aux traceurs et au stockage dans le navigateur sont détaillées dans la <LegalViewButton view="cookies">Politique Cookies</LegalViewButton>.</p>
      </>,
    },
    {
      id: 'suspension', title: 'Signalement, suspension et fin d’utilisation', content: <>
        <p>Un utilisateur peut cesser d’utiliser PAGE_237 à tout moment. PAGE_237 peut limiter ou suspendre un compte en cas de risque pour les personnes, de fraude présumée, de demande légale ou de manquement aux présentes conditions. Dans la mesure du possible, le motif et les voies de contact sont communiqués à la personne concernée.</p>
        <p>Pour signaler un problème, écrivez à <a className="font-semibold text-[#005C3E] hover:underline" href={`mailto:${supportEmail}`}>{supportEmail}</a>.</p>
      </>,
    },
    {
      id: 'droit', title: 'Mise à jour et droit applicable', content: <>
        <p>Les présentes CGU peuvent être actualisées. La date affichée en tête indique la version en vigueur sur le site. Les conditions applicables à une commande payante sont également présentées avant sa confirmation.</p>
        <p>Les présentes conditions sont destinées à un service exploité au Cameroun et s’interprètent sous réserve des règles impératives applicables dans la juridiction compétente.</p>
        <div className="rounded-xl bg-slate-50 p-4 text-xs leading-6"><strong className="text-slate-700">Textes de référence :</strong><ul className="mt-2 list-disc space-y-2 pl-5">{officialSources.map(source => <li key={source.href}><ExternalLink href={source.href}>{source.label}</ExternalLink></li>)}</ul></div>
      </>,
    },
    {
      id: 'editeur', title: 'Éditeur et contact', content: <PublisherDetails />,
    },
  ];

  return <LegalLayout icon={BookOpen} label="Règles du service" title="Conditions Générales d’Utilisation" description="Les règles qui encadrent l’accès à PAGE_237, les comptes, les fiches professionnelles et les mises en relation." sections={sections} />;
};

export const SalesTermsPage: React.FC = () => {
  const sections: LegalSection[] = [
    {
      id: 'champ', title: 'Champ d’application', content: <>
        <p>Les présentes Conditions Générales de Vente concernent les offres payantes proposées par PAGE_237 à ses clients professionnels, par exemple un abonnement, une option de visibilité, une campagne ou une vérification lorsqu’elle est effectivement disponible.</p>
        <p>Les prestations vendues par un professionnel inscrit sont conclues entre ce professionnel et son client. Leur prix, leur exécution, leurs garanties et leurs conditions d’annulation relèvent de l’offre du professionnel, sauf mention contraire claire lors de la commande.</p>
      </>,
    },
    {
      id: 'offres-prix', title: 'Offres et prix', content: <>
        <p>La formule, sa durée, son prix et les éventuels frais ou taxes applicables doivent être affichés avant la confirmation de la commande. Le récapitulatif présenté au moment du paiement prévaut pour l’offre choisie.</p>
        <p>Aucun tarif présenté dans une maquette ou une interface de démonstration ne vaut confirmation d’une offre réellement disponible. Si le paiement correspondant n’est pas activé, aucune commande ne doit être considérée comme payée.</p>
      </>,
    },
    {
      id: 'commande', title: 'Commande et paiement', content: <>
        <p>Avant de confirmer, le client professionnel vérifie les éléments du récapitulatif et les coordonnées de facturation. Une commande est réputée prise en compte après confirmation par le système de paiement et émission d’une confirmation PAGE_237.</p>
        <p>Les moyens de paiement sont ceux effectivement proposés et opérationnels au moment de la commande. La présence d’une option Mobile Money dans l’interface ne garantit pas, à elle seule, qu’un opérateur ou une passerelle soit disponible.</p>
      </>,
    },
    {
      id: 'abonnement', title: 'Durée, renouvellement et résiliation', content: <>
        <p>La durée de la formule figure dans le récapitulatif avant paiement. Le renouvellement n’est automatique que si cette modalité est expressément annoncée et acceptée lors de la commande.</p>
        <p>Les règles de résiliation et la date de fin d’accès sont précisées dans l’offre souscrite. Toute période de grâce ou avantage de renouvellement s’applique uniquement s’il est clairement indiqué dans cette offre.</p>
      </>,
    },
    {
      id: 'annulation', title: 'Annulation, réclamation et remboursement', content: <>
        <p>Pour une question relative à une commande PAGE_237, le client peut contacter l’assistance à <a className="font-semibold text-[#005C3E] hover:underline" href={`mailto:${supportEmail}`}>{supportEmail}</a> en joignant la référence de transaction, le montant et la date, sans transmettre de code secret ni de mot de passe.</p>
        <p>Les demandes d’annulation et de remboursement sont examinées selon les conditions de l’offre, l’état d’exécution du service et les règles impératives applicables. Aucune clause des présentes ne limite les droits qui ne peuvent légalement être écartés.</p>
        <p>Pour une prestation achetée auprès d’un professionnel tiers, la demande doit être adressée à ce professionnel, qui reste le cocontractant du client.</p>
      </>,
    },
    {
      id: 'facturation', title: 'Confirmation et justificatifs', content: <>
        <p>Le justificatif de commande indique l’offre, le montant, la date et la référence du paiement lorsque ces éléments sont disponibles. Le professionnel client est responsable des informations de facturation qu’il communique.</p>
      </>,
    },
    {
      id: 'litiges', title: 'Réclamations et mise à jour', content: <>
        <p>Les présentes CGV peuvent être mises à jour. La version applicable à une commande est celle présentée au client avant sa confirmation. Pour toute difficulté, contactez d’abord l’assistance PAGE_237 avec les informations de la commande.</p>
        <p>Ces conditions sont destinées à une activité exercée au Cameroun et s’appliquent sous réserve des règles impératives de protection des consommateurs et de commerce électronique applicables.</p>
        <div className="rounded-xl bg-slate-50 p-4 text-xs leading-6"><strong className="text-slate-700">Textes de référence :</strong><ul className="mt-2 list-disc space-y-2 pl-5">{officialSources.map(source => <li key={source.href}><ExternalLink href={source.href}>{source.label}</ExternalLink></li>)}</ul></div>
      </>,
    },
    {
      id: 'editeur', title: 'Vendeur et contact', content: <PublisherDetails />,
    },
  ];

  return <LegalLayout icon={CreditCard} label="Offres professionnelles" title="Conditions Générales de Vente" description="Les modalités d’achat d’abonnements et d’options proposés par PAGE_237. Les prestations des professionnels tiers sont vendues directement par ces professionnels." sections={sections} />;
};

export const PrivacyPage: React.FC = () => {
  const sections: LegalSection[] = [
    {
      id: 'responsable', title: 'Responsable du traitement et contact', content: <>
        <PublisherDetails />
        <p>PAGE_237 doit compléter l’identité juridique et l’adresse de l’exploitant avant l’ouverture commerciale. Pour toute question sur vos données ou pour exercer vos droits, contactez <a className="font-semibold text-[#005C3E] hover:underline" href={`mailto:${supportEmail}`}>{supportEmail}</a>.</p>
      </>,
    },
    {
      id: 'donnees', title: 'Données susceptibles d’être traitées', content: <>
        <ul className="list-disc space-y-2 pl-5">
          <li><strong className="text-slate-800">Compte et authentification :</strong> adresse e-mail, numéro de téléphone, nom affiché, identifiant de compte, rôle, photo de profil et données nécessaires à la connexion.</li>
          <li><strong className="text-slate-800">Fiche professionnelle :</strong> coordonnées et informations d’établissement, ville, services, tarifs, horaires, photos et contenu que le professionnel choisit de publier.</li>
          <li><strong className="text-slate-800">Échanges et activité :</strong> messages, demandes, réservations, avis, réponses et demandes adressées à l’assistance, dans la mesure où ces fonctions sont activées.</li>
          <li><strong className="text-slate-800">Données techniques :</strong> informations de session, journaux nécessaires au fonctionnement et à la protection du service, ainsi que les données techniques transmises lors du chargement de ressources externes.</li>
        </ul>
        <p>Ne communiquez pas de donnée sensible dans un champ libre. À la date de cette version, le dépôt sécurisé des pièces d’identité n’est pas opérationnel. N’envoyez pas de véritable pièce d’identité ou donnée de paiement au moyen d’un écran de démonstration.</p>
      </>,
    },
    {
      id: 'finalites', title: 'Pourquoi ces données sont utilisées', content: <>
        <p>Les données sont utilisées, selon les fonctions actives, pour créer et sécuriser les comptes, afficher les fiches publiées, permettre la mise en relation, traiter les messages et demandes, répondre à l’assistance, maintenir le service et prévenir les abus.</p>
        <p>Les communications de service (par exemple, confirmation de compte ou réponse à une demande) peuvent être envoyées aux coordonnées associées au compte. Les messages promotionnels ne doivent être envoyés que lorsque leur envoi repose sur une base valable et que les modalités d’opposition sont indiquées.</p>
      </>,
    },
    {
      id: 'bases', title: 'Fondement et caractère nécessaire', content: <>
        <p>Les données strictement nécessaires à la création du compte et à la fourniture d’une fonction sont traitées pour exécuter cette relation. Les données facultatives sont utilisées lorsque vous choisissez de les renseigner ou de publier un contenu. Certaines données techniques peuvent être traitées pour protéger le service ou répondre à une obligation légale.</p>
        <p>Les champs obligatoires sont signalés dans l’interface. Si une information nécessaire n’est pas fournie, la fonction correspondante peut ne pas être disponible.</p>
      </>,
    },
    {
      id: 'destinataires', title: 'Destinataires et prestataires', content: <>
        <p>Les informations affichées sur une fiche professionnelle sont visibles publiquement. Les coordonnées ou contenus d’une demande sont communiqués au professionnel concerné lorsque cela est nécessaire pour répondre à cette demande.</p>
        <p>La version auditée utilise des prestataires techniques pour l’authentification, l’hébergement et certaines données de profil ou de messagerie lorsque les fonctions correspondantes sont activées. L’exploitant doit indiquer les prestataires réellement utilisés, leurs rôles et leurs pays d’hébergement avant l’ouverture commerciale.</p>
        <p>La police du site est chargée depuis Google Fonts. La carte peut charger des tuiles d’OpenStreetMap lorsque cette vue est utilisée. Ces chargements impliquent une requête technique depuis votre navigateur vers le fournisseur concerné.</p>
      </>,
    },
    {
      id: 'conservation', title: 'Durée de conservation et transferts', content: <>
        <p>Les données de compte sont conservées pendant la durée d’utilisation du compte, puis supprimées ou archivées selon les besoins techniques et les obligations de l’exploitant. Les durées exactes doivent être fixées et documentées par l’exploitant pour chaque catégorie de donnée.</p>
        <p>Certains prestataires peuvent traiter des données en dehors du Cameroun. Avant la mise en production, l’exploitant doit confirmer les régions d’hébergement, les sous-traitants réellement activés et les garanties applicables aux transferts.</p>
      </>,
    },
    {
      id: 'droits', title: 'Vos demandes concernant vos données', content: <>
        <p>Vous pouvez demander l’accès aux données vous concernant, leur rectification ou leur suppression, ainsi que poser une question sur leur utilisation. Adressez votre demande à <a className="font-semibold text-[#005C3E] hover:underline" href={`mailto:${supportEmail}`}>{supportEmail}</a> depuis l’adresse associée au compte lorsque cela est possible. L’équipe peut demander des éléments raisonnables pour vérifier votre identité.</p>
        <p>Une suppression peut être différée ou limitée lorsqu’une conservation est nécessaire pour respecter une obligation, traiter une réclamation ou protéger les droits d’une personne. Une réponse indiquera les suites données à la demande.</p>
      </>,
    },
    {
      id: 'securite', title: 'Sécurité et limites de la version actuelle', content: <>
        <p>PAGE_237 applique des mesures organisationnelles et techniques adaptées aux fonctions déployées. La sécurité dépend également de la configuration du projet et des contrôles d’accès que l’exploitant met en place.</p>
        <p>La version du site examinée comprend encore des fonctions de démonstration et des données conservées uniquement dans l’état du navigateur. L’existence d’un formulaire ne signifie pas qu’un fichier a été transmis ou qu’un paiement a été encaissé. Les parcours de documents d’identité et de paiement doivent faire l’objet d’une activation sécurisée avant leur usage réel.</p>
      </>,
    },
    {
      id: 'textes', title: 'Texte de référence', content: <>
        <p>La présente politique est rédigée en tenant compte du cadre camerounais applicable, notamment de la loi n° 2024/017 du 23 décembre 2024 relative à la protection des données à caractère personnel.</p>
        <ExternalLink href={officialSources[0].href}>{officialSources[0].label}</ExternalLink>
      </>,
    },
  ];

  return <LegalLayout icon={LockKeyhole} label="Données personnelles" title="Politique de confidentialité" description="Quelles données PAGE_237 peut traiter, à quelles fins et comment nous contacter pour une demande relative à vos données." sections={sections} />;
};

export const CookiesPage: React.FC = () => {
  const sections: LegalSection[] = [
    {
      id: 'fonctionnement', title: 'Cookies et stockage du navigateur', content: <>
        <p>PAGE_237 affiche un choix de confidentialité après la connexion au compte, et non pendant l’inscription ou la connexion. Le choix (accepter, refuser ou personnaliser) est conservé dans le stockage local du navigateur.</p>
        <p>Le service d’authentification conserve la session de connexion dans le stockage du navigateur afin de maintenir la connexion. Cette session est nécessaire à l’authentification et n’est pas un cookie publicitaire. Effacer les données du site peut déconnecter l’utilisateur.</p>
        <p>Les fonctions facultatives de mesure d’audience et de personnalisation ne sont pas actuellement reliées à des traceurs tiers. Les préférences enregistrées pourront être modifiées depuis le pied de page, rubrique « Gérer mes choix ».</p>
      </>,
    },
    {
      id: 'tiers', title: 'Ressources externes', content: <>
        <p>Le chargement de Google Fonts et de la carte OpenStreetMap peut établir une connexion au fournisseur correspondant et lui transmettre les données techniques habituelles d’une requête web, comme l’adresse IP et les informations du navigateur. Ces ressources ne sont chargées que lorsque les éléments correspondants sont affichés.</p>
      </>,
    },
    {
      id: 'choix', title: 'Vos choix', content: <>
        <p>Les éléments nécessaires au fonctionnement du compte restent actifs. Vous pouvez accepter, refuser ou personnaliser les usages facultatifs, puis modifier ce choix à tout moment avec le bouton « Gérer mes choix » du pied de page.</p>
        <p>Vous pouvez également effacer les données du site dans les réglages de votre navigateur. Cela peut déconnecter votre compte et supprimer vos préférences locales.</p>
      </>,
    },
    {
      id: 'contact', title: 'Contact et informations de l’exploitant', content: <PublisherDetails />,
    },
  ];

  return <LegalLayout icon={Cookie} label="Stockage et traceurs" title="Politique Cookies" description="Comment PAGE_237 utilise la session du navigateur, le stockage local et certaines ressources externes." sections={sections} />;
};

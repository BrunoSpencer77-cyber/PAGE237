import React from 'react';
import { useApp } from '../../context/AppContext';
import { ShieldCheck, ArrowLeft, Phone, MapPin, Mail, HelpCircle, FileText, CheckCircle2 } from 'lucide-react';

export const AboutPage: React.FC = () => {
  const { setActiveView } = useApp();

  return (
    <div className="bg-slate-50 min-h-screen py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <button
          onClick={() => setActiveView('home')}
          className="inline-flex items-center gap-2.5 px-4 py-2 rounded-xl bg-white border border-slate-200/90 text-xs font-black text-slate-700 shadow-xs hover:border-[#005C3E] hover:text-[#005C3E] hover:shadow-md transition-all active:scale-95 group mb-6"
        >
          <span className="w-6 h-6 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500 group-hover:bg-[#005C3E]/10 group-hover:text-[#005C3E] group-hover:-translate-x-0.5 transition-all">
            <ArrowLeft className="w-3.5 h-3.5" />
          </span>
          <span>Retour à l'accueil</span>
        </button>

        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200/90 shadow-sm space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#005C3E]/10 text-[#005C3E] text-xs font-bold">
            Identité & Mission
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            À propos de PAGE_237
          </h1>
          <p className="text-sm text-slate-700 leading-relaxed">
            <strong>PAGE_237</strong> est la plateforme numérique de référence conçue pour connecter les citoyens camerounais avec l’économie réelle locale. Le chiffre <strong>237</strong> fait hommage direct à l'indicatif téléphonique international du Cameroun (+237).
          </p>

          <div className="space-y-4 text-xs text-slate-600 leading-relaxed">
            <h3 className="font-bold text-slate-900 text-sm">Pourquoi PAGE_237 ?</h3>
            <p>
              Contrairement aux plateformes d'importation massives ou aux simples réseaux sociaux sans structure légale, PAGE_237 valorise les artisans, professions libérales, cliniques, ingénieurs et commerces implantés au Cameroun.
            </p>

            <h3 className="font-bold text-slate-900 text-sm">Nos piliers fondateurs</h3>
            <ul className="space-y-2 list-disc pl-5">
              <li><strong>Vérification Manuelle :</strong> Chaque établissement peut soumettre son RCCM, NIU ou agrément pour prouver son existence légale.</li>
              <li><strong>Contact Direct :</strong> Les clients échangent sans intermédiaire par WhatsApp ou appel téléphonique.</li>
              <li><strong>Intégration Mobile Money :</strong> Souscriptions simplifiées via MTN MoMo et Orange Money en Franc CFA (XAF).</li>
              <li><strong>Protection Anti-fraude :</strong> Algorithme Python détectant les abus et protégeant la visibilité des entreprises.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export const TermsPage: React.FC = () => {
  const { setActiveView } = useApp();

  return (
    <div className="bg-slate-50 min-h-screen py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <button
          onClick={() => setActiveView('home')}
          className="inline-flex items-center gap-2.5 px-4 py-2 rounded-xl bg-white border border-slate-200/90 text-xs font-black text-slate-700 shadow-xs hover:border-[#005C3E] hover:text-[#005C3E] hover:shadow-md transition-all active:scale-95 group mb-6"
        >
          <span className="w-6 h-6 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500 group-hover:bg-[#005C3E]/10 group-hover:text-[#005C3E] group-hover:-translate-x-0.5 transition-all">
            <ArrowLeft className="w-3.5 h-3.5" />
          </span>
          <span>Retour à l'accueil</span>
        </button>

        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200/90 shadow-sm space-y-6 text-xs text-slate-700 leading-relaxed">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Conditions Générales d'Utilisation (CGU)
          </h1>
          <p className="text-slate-500 text-[11px]">
            Dernière mise à jour : Février 2025 • Conforme au cadre réglementaire des communications électroniques au Cameroun (+237).
          </p>

          <h3 className="font-bold text-slate-900 text-sm">1. Objet du service</h3>
          <p>
            PAGE_237 est un service d'annuaire et de mise en relation professionnelle au Cameroun. Les informations sont fournies par les établissements sous leur responsabilité.
          </p>

          <h3 className="font-bold text-slate-900 text-sm">2. Engagements des professionnels</h3>
          <p>
            Tout professionnel inscrit s'engage à publier des informations véridiques, des tarifs en Franc CFA (XAF) loyaux et à honorer les devis ou rendez-vous acceptés.
          </p>

          <h3 className="font-bold text-slate-900 text-sm">3. Abonnements et Période de Grâce</h3>
          <p>
            Les abonnements Pro (mensuel, trimestriel, annuel) bénéficient d'une période de grâce de 7 jours consécutifs après la date de fin prévue, permettant le maintien de la fiche sans interruption brutale de service.
          </p>
        </div>
      </div>
    </div>
  );
};

export const PrivacyPage: React.FC = () => {
  const { setActiveView } = useApp();

  return (
    <div className="bg-slate-50 min-h-screen py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <button
          onClick={() => setActiveView('home')}
          className="inline-flex items-center gap-2.5 px-4 py-2 rounded-xl bg-white border border-slate-200/90 text-xs font-black text-slate-700 shadow-xs hover:border-[#005C3E] hover:text-[#005C3E] hover:shadow-md transition-all active:scale-95 group mb-6"
        >
          <span className="w-6 h-6 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500 group-hover:bg-[#005C3E]/10 group-hover:text-[#005C3E] group-hover:-translate-x-0.5 transition-all">
            <ArrowLeft className="w-3.5 h-3.5" />
          </span>
          <span>Retour à l'accueil</span>
        </button>

        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200/90 shadow-sm space-y-6 text-xs text-slate-700 leading-relaxed">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Politique de Confidentialité & Protection des Données
          </h1>

          <p>
            La protection de vos données personnelles est une priorité pour PAGE_237. Nous appliquons le principe de minimisation des données : seuls les numéros de téléphone et adresses nécessaires à la mise en relation sont collectés.
          </p>

          <h3 className="font-bold text-slate-900 text-sm">Sécurité des justificatifs de vérification</h3>
          <p>
            Les documents officiels soumis (RCCM, NIU, CNI) sont conservés dans un espace Firestore hautement sécurisé, accessible uniquement aux administrateurs habilités, et ne sont jamais publiés sur les fiches publiques des utilisateurs.
          </p>
        </div>
      </div>
    </div>
  );
};

export const FaqPage: React.FC = () => {
  const { setActiveView } = useApp();

  const faqs = [
    {
      q: "Comment obtenir le badge officiel 'Vérifié (+237)' ?",
      a: "Depuis votre espace professionnel, rendez-vous dans l'onglet 'Vérification Manuelle' et téléchargez votre registre de commerce (RCCM) ou numéro d'identifiant unique (NIU). Notre équipe valide votre dossier sous 48h."
    },
    {
      q: "Quels sont les moyens de paiement acceptés pour les formules Pro ?",
      a: "PAGE_237 accepte directement les paiements Mobile Money via MTN MoMo (*126#) et Orange Money (#150#) en Franc CFA (XAF), avec émission immédiate d'une facture officielle."
    },
    {
      q: "Que se passe-t-il lorsque mon abonnement expire ?",
      a: "Vous bénéficiez automatiquement d'une période de grâce de 7 jours pendant laquelle votre profil reste actif. Vous recevez des notifications pour renouveler en toute sérénité."
    },
    {
      q: "Le client paie-t-il pour utiliser PAGE_237 ?",
      a: "Non ! L'accès, la recherche, la consultation des coordonnées et la prise de contact sont 100% gratuits pour tous les visiteurs et particuliers au Cameroun."
    }
  ];

  return (
    <div className="bg-slate-50 min-h-screen py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <button
          onClick={() => setActiveView('home')}
          className="inline-flex items-center gap-2.5 px-4 py-2 rounded-xl bg-white border border-slate-200/90 text-xs font-black text-slate-700 shadow-xs hover:border-[#005C3E] hover:text-[#005C3E] hover:shadow-md transition-all active:scale-95 group mb-6"
        >
          <span className="w-6 h-6 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500 group-hover:bg-[#005C3E]/10 group-hover:text-[#005C3E] group-hover:-translate-x-0.5 transition-all">
            <ArrowLeft className="w-3.5 h-3.5" />
          </span>
          <span>Retour à l'accueil</span>
        </button>

        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200/90 shadow-sm space-y-6">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Centre d'Aide & Questions Fréquentes (FAQ)
          </h1>

          <div className="space-y-4 pt-2">
            {faqs.map((f, i) => (
              <div key={i} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs">
                <h3 className="font-bold text-slate-900 text-sm mb-1">{f.q}</h3>
                <p className="text-slate-600 leading-relaxed">{f.a}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

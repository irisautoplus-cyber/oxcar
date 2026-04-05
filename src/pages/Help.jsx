import { useState, useMemo } from 'react';
import { ChevronDown, Shield, AlertCircle, Lock, Phone, MessageSquare, MapPin, Search, User, FileText, CreditCard, Zap, HelpCircle, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

const FAQ_SECTIONS = [
  {
    title: 'Compte',
    icon: User,
    faqs: [
      {
        q: 'Comment puis-je créer un compte ?',
        a: 'Cliquez sur "S\'inscrire" sur la page d\'accueil → Entrez votre email et créez un mot de passe fort → Vérifiez votre email → Complétez votre profil (nom, téléphone, localisation) → Vous êtes prêt à explorer OXCAR !',
      },
      {
        q: 'Comment modifier mon profil ?',
        a: 'Allez dans les paramètres de votre compte → Cliquez sur "Éditer le profil" → Modifiez vos informations personnelles, photo, description → Sauvegardez les changements. Votre profil mis à jour sera visible immédiatement aux autres utilisateurs.',
      },
      {
        q: 'Comment changer mon mot de passe ?',
        a: 'Allez dans Paramètres → Sécurité → "Changer le mot de passe" → Entrez votre ancien mot de passe → Créez un nouveau mot de passe fort (au moins 12 caractères avec majuscules, minuscules, chiffres et symboles) → Confirmez.',
      },
      {
        q: 'Puis-je supprimer mon compte ?',
        a: 'Oui, vous pouvez demander la suppression de votre compte dans les paramètres. Votre profil, annonces et messages seront supprimés après 30 jours. Les données transactionnelles seront conservées pour conformité légale.',
      },
    ],
  },
  {
    title: 'Annonces',
    icon: FileText,
    faqs: [
      {
        q: 'Comment publier une annonce ?',
        a: 'Rendez-vous dans la section correspondante (Marketplace, Services, Opportunités, Transport) → Cliquez sur "Ajouter une annonce" → Remplissez les détails (titre, description, prix, photos) → Cliquez sur "Publier" → Votre annonce est maintenant visible à tous les utilisateurs.',
      },
      {
        q: 'Comment pouvez-vous aider ? Combien ça coûte ?',
        a: 'Les annonces basiques sont gratuites pour tous. Les vendeurs et prestataires abonnés (forfaits premium) bénéficient de : publications illimitées, publicités prioritaires, meilleur positionnement dans les recherches. Voir les forfaits disponibles.',
      },
      {
        q: 'Comment les ventes flash fonctionnent-elles ?',
        a: 'Les ventes flash sont des offres limitées dans le temps (généralement 24-48h) avec prix réduits. Pour publier une vente flash : allez dans la section "Ventes Flash" → Cliquez "Ajouter une vente" → Définissez le prix réduit et la date d\'expiration → Publiez. Votre offre apparaît en priorité pour attirer les acheteurs.',
      },
      {
        q: 'Puis-je modifier ou supprimer mon annonce ?',
        a: 'Oui, cliquez sur votre annonce → Bouton "Éditer" pour modifier les détails ou "Supprimer" pour la retirer. Vous pouvez modifier vos annonces à tout moment tant qu\'elles ne sont pas en transaction active.',
      },
      {
        q: 'Comment les utilisateurs trouvent-ils mes annonces ?',
        a: 'Vos annonces apparaissent dans : la recherche par catégorie et mots-clés, les recommandations IA personnalisées (basées sur l\'historique), les ventes flash si vous en publiez, le profil vendeur. Avoir des annonces bien rédigées, avec photos claires augmente la visibilité.',
      },
    ],
  },
  {
    title: 'Paiements & Crédits',
    icon: CreditCard,
    faqs: [
      {
        q: 'Quelles sont les méthodes de paiement acceptées ?',
        a: 'OXCAR accepte : Mobile Money, Wave, paiement à la livraison (espèces), virements bancaires directs. Les paiements s\'effectuent directement entre parties, hors plateforme. Aucune commission n\'est prélevée par OXCAR sur les transactions.',
      },
      {
        q: 'À quoi servent les crédits ?',
        a: 'Les crédits permettent : de contacter les vendeurs/prestataires (déduction automatique), d\'accéder à des opportunités premium IA (score élevé), de publier des annonces payantes. Les crédits s\'achètent via nos forfaits d\'abonnement ou recharges ponctuelles.',
      },
      {
        q: 'Comment recharger mon portefeuille ?',
        a: 'Allez dans votre Portefeuille → Cliquez "Recharger" → Sélectionnez le montant → Choisissez la méthode de paiement → Confirmez le paiement. Les crédits sont crédités immédiatement après paiement réussi.',
      },
      {
        q: 'Puis-je être remboursé ?',
        a: 'Les remboursements dépendent de l\'accord direct avec le vendeur/prestataire. OptiMarket peut medier en cas de litige mais ne garantit pas les remboursements. En cas de fraude avérée, nous pouvons bloquer l\'utilisateur et assister à la réclamation.',
      },
      {
        q: 'Comment fonctionnent les forfaits d\'abonnement ?',
        a: 'Trois options : Hebdomadaire (750 FCFA/sem), Mensuel (2 500 FCFA/mois, le plus populaire), Annuel (20 000 FCFA/an, -33%). Chaque forfait inclut des tokens utilisables pour les transactions premium. Résiliable à tout moment.',
      },
    ],
  },
  {
    title: 'Flash Sales & Opportunités',
    icon: Zap,
    faqs: [
      {
        q: 'Comment fonctionnent les ventes flash ?',
        a: 'Les ventes flash sont des offres limitées dans le temps avec prix réduits. Pour en trouver : allez dans "Ventes Flash" → filtrez par catégorie → les plus récentes apparaissent en premier. Vous voyez le temps restant et le stock disponible. Cliquez pour contacter le vendeur.',
      },
      {
        q: 'Comment accéder aux opportunités IA ?',
        a: 'Les opportunités sont détectées automatiquement par notre IA. Les opportunités basiques sont gratuites. Les opportunités premium (score élevé = plus rentables/réduites) nécessitent des crédits. Allez dans "Opportunités" → l\'IA affiche les meilleures pour votre profil.',
      },
      {
        q: 'Comment l\'IA détecte-t-elle les opportunités ?',
        a: 'Notre IA analyse : les tendances de marché en temps réel, les demandes croissantes, les prix du marché, les offres sous-valorisées. Elle crée automatiquement des scores d\'attractivité. Les opportunités avec scores élevés génèrent plus de retours potentiels.',
      },
      {
        q: 'Puis-je publier ma propre opportunité ?',
        a: 'Oui ! Allez dans "Opportunités" → "Publier une opportunité" → Décrivez votre projet, budget, délais, localisation → Publiez. Votre opportunité sera visible à tous les utilisateurs intéressés et à l\'IA pour amplification.',
      },
    ],
  },
  {
    title: 'Sécurité & Confiance',
    icon: Shield,
    faqs: [
      {
        q: 'Comment signaler un utilisateur ou une annonce suspecte ?',
        a: 'Vous pouvez signaler un contenu abusif, frauduleux ou illégal directement depuis l\'annonce en cliquant sur le bouton "Signaler". Fournissez une description détaillée du problème. Notre équipe examinera le rapport dans les 24h. Pour signaler un utilisateur, visitez son profil et cliquez sur "Signaler ce profil".',
      },
      {
        q: 'OXCAR garantit-il les transactions ?',
        a: 'OXCAR est une plateforme de mise en relation SANS responsabilité légale sur les transactions. Nous recommandons : (1) Utilisez notre messagerie intégrée pour communiquer ; (2) Rencontrez en lieu public et éclairé ; (3) Vérifiez l\'identité via le profil ; (4) Ne partagez jamais vos coordonnées bancaires par chat ; (5) En cas de litige, nous pouvons jouer un rôle de médiateur.',
      },
      {
        q: 'Comment puis-je vérifier l\'identité d\'un utilisateur ?',
        a: 'Consultez le profil de l\'utilisateur pour voir : son nom complet, sa date d\'inscription, ses évaluations, son nombre de transactions réussies, et ses badges (vendeur vérifié, etc.). Un profil avec historique positif et nombreuses bonnes évaluations est généralement fiable.',
      },
      {
        q: 'Quelles sont les pratiques sûres lors d\'une transaction ?',
        a: '✅ Bonnes pratiques : Rencontrez en lieu public → Vérifiez le produit/service avant paiement → Utilisez nos méthodes de paiement recommandées → Demandez un reçu → Gardez les preuves de communication → Signalez immédiatement tout problème.\n\n❌ À éviter : Envoyer de l\'argent à l\'avance sans garantie → Donner des infos bancaires par chat → Accepter des chèques ou virements suspects → Effectuer des transactions hors plateforme.',
      },
      {
        q: 'Que faire en cas de fraude ou escroquerie ?',
        a: '1️⃣ Signalez immédiatement à OptiMarket via notre formulaire de signalement\n2️⃣ Conservez toutes les preuves (messages, photos, preuves de paiement)\n3️⃣ Demandez une médiation via notre support\n4️⃣ Si montant élevé : déposez plainte auprès des autorités locales\n5️⃣ Signalez le compte utilisateur frauduleux pour blocage',
      },
    ],
  },
  {
    title: 'Comptes & Profils',
    icon: Lock,
    faqs: [
      {
        q: 'Comment sécuriser mon compte ?',
        a: 'Utilisez un mot de passe fort et unique → Ne partagez jamais vos identifiants → Mettez à jour votre email et téléphone régulièrement → Activez les notifications de connexion → Déconnectez-vous des appareils publics → Signalez toute activité suspecte immédiatement.',
      },
      {
        q: 'Que faire si mon compte est compromis ?',
        a: 'Changez immédiatement votre mot de passe → Vérifiez l\'historique de vos transactions → Contactez notre support : security@oxcar.app → Signalez tout accès non autorisé → Bloquez temporairement votre compte si nécessaire.',
      },
      {
        q: 'Puis-je avoir plusieurs comptes ?',
        a: 'Non, vous ne pouvez avoir qu\'un seul compte par email. Avoir plusieurs comptes pour contourner les suspensions ou restrictions est interdit et entraîne le blocage permanent de tous les comptes.',
      },
    ],
  },
  {
    title: 'Transactions & Paiements',
    icon: Phone,
    faqs: [
      {
        q: 'Quelles sont les méthodes de paiement acceptées ?',
        a: 'OXCAR accepte : Mobile Money, Wave, paiement à la livraison (espèces), et virements bancaires directs. Les paiements ne passent pas par OXCAR — ils s\'effectuent directement entre parties.',
      },
      {
        q: 'Puis-je être remboursé si je ne suis pas satisfait ?',
        a: 'Les remboursements dépendent de l\'accord direct avec le vendeur/prestataire. OXCAR ne garantit pas les remboursements. En cas de litige, nous pouvons medier pour trouver une solution amiable.',
      },
      {
        q: 'Comment fonctionnent les frais OptiMarket ?',
        a: 'OXCAR ne prélève aucune commission sur les transactions standard. Certaines fonctionnalités premium (abonnements, tokens) sont optionnels. Les frais de paiement (Mobile Money, Wave) sont à la charge de l\'utilisateur selon son choix.',
      },
    ],
  },
  {
    title: 'Communication & Messagerie',
    icon: MessageSquare,
    faqs: [
      {
        q: 'Pourquoi utiliser la messagerie OptiMarket ?',
        a: 'Notre messagerie intégrée : conserve l\'historique → reste sécurisée → permet la médiation en cas de litige → protège vos données personnelles → évite les arnaques SMS/WhatsApp.',
      },
      {
        q: 'Mes messages sont-ils privés ?',
        a: 'Oui, vos messages sont confidentiels entre vous et l\'autre utilisateur. OptiMarket ne peut accéder à vos messages que pour résoudre les litiges avec votre consentement ou sur demande légale.',
      },
      {
        q: 'Que faire si je reçois des messages de harcèlement ?',
        a: 'Bloquez immédiatement l\'utilisateur → Signalez le message abusif → Conservez les preuves → Contactez notre support. Le harcèlement répété entraîne la suspension du compte.',
      },
    ],
  },
  {
    title: 'Services & Transport',
    icon: MapPin,
    faqs: [
      {
        q: 'Les chauffeurs et prestataires sont-ils assurés ?',
        a: 'Les prestataires (chauffeurs, artisans, etc.) sont des travailleurs indépendants responsables de leur propre assurance. OXCAR ne saurait être tenu responsable d\'accidents ou dommages. Avant d\'utiliser un service, vérifiez que le prestataire possède les licences et assurances requises.',
      },
      {
        q: 'Comment vérifier si un artisan est qualifié ?',
        a: 'Consultez son profil → vérifiez ses évaluations → lisez les commentaires détaillés → demandez ses certifications/diplômes → vérifiez son expérience dans le domaine → demandez des références.',
      },
      {
        q: 'Que faire en cas d\'accident lors d\'une course ?',
        a: 'Signalez immédiatement → Prenez des photos des dégâts → Obtenez les infos du chauffeur → Notifiez l\'assurance du chauffeur → Déposez plainte si nécessaire → Signifiez l\'incident à OXCAR pour médiation.',
      },
    ],
  },
];

export default function Help() {
  const [expandedIndex, setExpandedIndex] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const toggleFAQ = (idx) => {
    setExpandedIndex(expandedIndex === idx ? null : idx);
  };

  // Filtrer les FAQs par recherche
  const filteredSections = useMemo(() => {
    if (!searchQuery.trim()) return FAQ_SECTIONS;

    return FAQ_SECTIONS.map(section => ({
      ...section,
      faqs: section.faqs.filter(faq =>
        faq.q.toLowerCase().includes(searchQuery.toLowerCase()) ||
        faq.a.toLowerCase().includes(searchQuery.toLowerCase())
      ),
    })).filter(section => section.faqs.length > 0);
  }, [searchQuery]);

  const hasResults = filteredSections.some(s => s.faqs.length > 0);

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800 mb-2">Centre d'Aide</h1>
        <p className="text-slate-600 mb-4">Trouvez rapidement une réponse à vos questions</p>

        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder="Rechercher dans l'aide..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 border-2 border-slate-200 focus:border-orange-400 rounded-xl outline-none transition-colors"
          />
        </div>
      </div>

      {/* Comment pouvons-nous vous aider */}
      {!searchQuery && (
        <div className="mt-8 mb-8">
          <h2 className="text-lg font-bold text-slate-800 mb-4">Comment pouvons-nous vous aider?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { icon: HelpCircle, title: 'Questions générales', desc: 'Support sur l\'utilisation de la plateforme' },
              { icon: MessageCircle, title: 'Contacter le support', desc: 'Parlez directement à notre équipe' },
              { icon: AlertCircle, title: 'Signaler un problème', desc: 'Fraude, bug ou contenu inapproprié' }
            ].map((item, i) => {
              const Icon = item.icon;
              const link = i === 1 ? '/contact' : '/contact';
              return (
                <Link
                  key={i}
                  to={link}
                  className="p-4 rounded-xl border-2 border-slate-200 bg-white hover:border-orange-400 hover:bg-orange-50 transition-all text-left group"
                >
                  <Icon className="w-6 h-6 text-orange-500 mb-2 group-hover:scale-110 transition-transform" />
                  <h3 className="font-semibold text-slate-800 text-sm">{item.title}</h3>
                  <p className="text-xs text-slate-600 mt-1">{item.desc}</p>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {searchQuery && !hasResults && (
        <div className="bg-orange-50 border border-orange-200 rounded-xl p-6 text-center mt-8">
          <AlertCircle className="w-10 h-10 text-orange-500 mx-auto mb-2" />
          <p className="text-slate-700 font-medium">Aucun résultat trouvé pour "{searchQuery}"</p>
          <p className="text-sm text-slate-600 mt-1">Essayez d'autres mots-clés ou parcourez les catégories ci-dessous.</p>
        </div>
      )}

      <div className="space-y-8 mt-8">
        {filteredSections.map((section, sectionIdx) => {
          const IconComponent = section.icon;
          return (
            <div key={sectionIdx} className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              
              {/* Section Header */}
              <div className="bg-gradient-to-r from-slate-50 to-slate-100 px-6 py-4 flex items-center gap-3 border-b border-slate-200">
                <IconComponent className="w-6 h-6 text-orange-500" />
                <h2 className="text-lg font-bold text-slate-800">{section.title}</h2>
              </div>

              {/* FAQs */}
              <div className="divide-y divide-slate-100">
                {section.faqs.map((faq, idx) => {
                  const globalIdx = sectionIdx * 100 + idx;
                  const isExpanded = expandedIndex === globalIdx;

                  return (
                    <div key={idx}>
                      <button
                        onClick={() => toggleFAQ(globalIdx)}
                        className="w-full px-6 py-4 flex items-start justify-between gap-4 hover:bg-slate-50 transition-colors text-left group"
                      >
                        <span className="text-sm font-semibold text-slate-800 leading-relaxed">{faq.q}</span>
                        <ChevronDown
                          className={`w-5 h-5 text-slate-400 shrink-0 transition-transform group-hover:text-slate-600 ${
                            isExpanded ? 'rotate-180' : ''
                          }`}
                        />
                      </button>

                      {isExpanded && (
                        <div className="px-6 pb-4 text-sm text-slate-600 leading-relaxed whitespace-pre-wrap bg-slate-50/50">
                          {faq.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Support CTA */}
      <div className="bg-orange-50 border border-orange-200 rounded-xl p-6 mt-8 text-center">
        <AlertCircle className="w-8 h-8 text-orange-500 mx-auto mb-3" />
        <h3 className="font-bold text-slate-800 mb-1">Vous n'avez pas trouvé la réponse ?</h3>
        <p className="text-sm text-slate-600 mb-3">Notre équipe support est là pour vous aider.</p>
        <Link
          to="/contact"
          className="inline-block bg-orange-500 hover:bg-orange-600 text-white px-5 py-2.5 rounded-lg font-medium transition-colors text-sm"
        >
          Contacter le support
        </Link>
      </div>
    </div>
  );
}
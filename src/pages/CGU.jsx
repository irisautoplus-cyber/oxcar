export default function CGU() {
  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-slate-800 mb-2">Conditions Générales d'Utilisation</h1>
      <p className="text-slate-500 mb-8">Dernière mise à jour : {new Date().toLocaleDateString('fr-FR')}</p>

      <div className="bg-red-50 border-l-4 border-red-500 p-5 rounded-r-xl mb-8">
        <p className="text-red-800 font-bold text-sm mb-2">
          ⚠️ AVIS LÉGAL IMPORTANT
        </p>
        <p className="text-red-800 text-sm">
          <strong>OXCAR est une plateforme technologique de mise en relation SANS responsabilité légale.</strong> Nous ne sommes ni vendeur, ni acheteur, ni prestataire, ni employeur, ni établissement financier. Chaque transaction s'effectue directement entre parties indépendantes. Vous êtes seul responsable de vérifier l'identité, les qualifications et la légalité de vos partenaires commerciaux.
        </p>
        <p className="text-red-800 text-sm mt-2">
          <strong>OXCAR est une marque commerciale et une plateforme marketplace exploitée par la société IRISFUNDGROUP (RCCM : CI-ABJ-03-2023-B12-02849).</strong>
        </p>
      </div>

      <div className="space-y-8">

        <Section title="1. Présentation de la Plateforme">
          <p>OXCAR est une marque commerciale et une plateforme marketplace numérique de mise en relation exploitée par la société IRISFUNDGROUP (RCCM : CI-ABJ-03-2023-B12-02849, basée en Côte d'Ivoire). La plateforme permet aux utilisateurs de publier, découvrir et contacter des vendeurs, prestataires, transporteurs et porteurs d'opportunités commerciales.</p>
          <p className="mt-3">OXCAR n'intervient pas dans les transactions entre utilisateurs et n'est en aucun cas partie aux contrats conclus entre eux. La plateforme est un intermédiaire technique dont le rôle exclusif est de faciliter les rencontres.</p>
          <p className="mt-3 font-semibold text-slate-700">OXCAR n'est PAS une banque, un opérateur de transport, une agence de placement, un courtier, une assurance ou un établissement financier.</p>
        </Section>

        <Section title="2. Inscription et Responsabilité du Compte">
          <ul className="list-disc pl-6 space-y-2">
            <li>L'inscription est gratuite. Certaines fonctionnalités avancées peuvent faire l'objet d'un abonnement optionnel.</li>
            <li>L'utilisateur s'engage à fournir des informations exactes, complètes et vérifiables.</li>
            <li>Chaque utilisateur est seul responsable de la sécurité de son compte et de ses identifiants.</li>
            <li>L'utilisateur doit être âgé d'au moins 18 ans ou avoir l'autorisation de son représentant légal.</li>
            <li>OXCAR se réserve le droit de suspendre ou supprimer tout compte violant les CGU, sans obligation de remboursement.</li>
            <li>L'utilisateur accepte que ses informations (email, téléphone, profil) soient visibles par les autres utilisateurs pour faciliters les transactions.</li>
          </ul>
        </Section>

        <Section title="3. Statut Juridique — Intermédiaire Technique Sans Responsabilité">
          <p className="font-semibold text-slate-700 mb-2">OXCAR, marque commerciale de IRISFUNDGROUP (RCCM : CI-ABJ-03-2023-B12-02849), est exclusivement une plateforme de mise en relation. À ce titre :</p>
          <ul className="list-disc pl-6 space-y-2">
            <li>OXCAR ne garantit pas la qualité, la conformité légale ou l'authenticité des produits et services proposés.</li>
            <li>OXCAR ne vérifie pas les identités, antécédents ou qualifications des utilisateurs.</li>
            <li>Les prestataires, chauffeurs et artisans référencés sont des travailleurs indépendants, NON employés ni sous-traitants d'OXCAR.</li>
            <li>OXCAR n'est responsable d'AUCUN litige, accident, vol, fraude ou différend entre utilisateurs.</li>
            <li>Les paiements s'effectuent directement entre parties. OXCAR ne collecte, ne détient ni ne transfère des fonds.</li>
            <li>OXCAR ne perçoit aucune commission sur les transactions (sauf services premium explicitement décrits).</li>
          </ul>
        </Section>

        <Section title="4. Services Transport — Responsabilité Exclusive du Conducteur">
           <p className="font-semibold text-slate-700 mb-2">Les chauffeurs et conducteurs référencés sont des prestataires indépendants, titulaires de leurs propres licences.</p>
           <ul className="list-disc pl-6 space-y-2 mt-2">
             <li>OXCAR n'est PAS un opérateur de transport au sens légal et ne assume aucune responsabilité légale pour les prestations de transport.</li>
             <li>OXCAR ne saurait être tenu responsable d'accidents, dommages, blessures, pertes ou vols survenant lors d'une course.</li>
            <li>L'utilisateur accepte de recourir à ses propres jugements quant au choix d'un prestataire.</li>
            <li>Les différends relatifs aux tarifs, itinéraires ou incidents doivent être résolus directement entre le client et le conducteur.</li>
            <li>OXCAR peut jouer un rôle de médiateur sans obligation de résultat.</li>
          </ul>
        </Section>

        <Section title="5. Services Artisans et Professionnels — Responsabilité du Prestataire">
           <p>Les artisans, techniciens, électriciens, plombiers et autres professionnels sont des prestataires indépendants exerçant sous leur propre responsabilité et assurance.</p>
           <ul className="list-disc pl-6 space-y-2 mt-2">
             <li>OXCAR ne supervise pas, n'inspecte pas et n'approuve pas les prestations réalisées.</li>
             <li>OXCAR ne cautionne pas la qualité du travail ni les résultats obtenus.</li>
            <li>Tout contrat, devis et garanties sont négociés directement entre le client et le prestataire.</li>
            <li>Les garanties légales applicables sont celles prévues entre les parties contractantes, pas OptiMarket.</li>
            <li>OXCAR n'est responsable d'aucun défaut, dommage ou mauvaise exécution du travail.</li>
          </ul>
        </Section>

        <Section title="6. Marketplace et Ventes Flash — Responsabilité du Vendeur">
           <p className="font-semibold text-slate-700 mb-2">Les annonces de produits et ventes flash sont des offres publiées par des vendeurs indépendants.</p>
           <ul className="list-disc pl-6 space-y-2 mt-2">
             <li>OXCAR ne garantit pas les stocks annoncés, les prix affichés, la qualité des produits ni les délais de livraison.</li>
             <li>OXCAR ne vérifie pas l'origine, l'authenticité ou la légalité des produits proposés.</li>
            <li>Toute réclamation relative à un produit (défaut, non-conformité, faux) doit être adressée au vendeur directement.</li>
            <li>OXCAR peut agir en tant que médiateur sans obligation de résultat.</li>
            <li>Les responsabilités légales du vendeur (garantie de conformité, droit de rétractation) s'appliquent, pas OptiMarket.</li>
          </ul>
        </Section>

        <Section title="7. Opportunités et Missions Commerciales">
          <p className="font-semibold text-orange-700 text-sm bg-orange-50 p-3 rounded mb-3">
            ⚠️ Les opportunités, missions et activités publiées ne constituent PAS des offres d'emploi, d'investissement ou de revenus garantis.
          </p>
          <ul className="list-disc pl-6 space-y-2">
            <li>OXCAR ne garantit AUCUN revenu, gain, rendement ou succès lié aux opportunités publiées.</li>
            <li>Les termes "opportunités" et "missions" désignent exclusivement des activités potentielles d'intermédiation ou prestation.</li>
            <li>Toute opportunité exposée doit être vérifiée indépendamment par l'utilisateur avant tout engagement financier.</li>
            <li>OXCAR décline toute responsabilité en cas de perte financière, escroquerie ou préjudice commercial.</li>
            <li>Les utilisateurs signalent les opportunités frauduleuses à OXCAR qui peut suspendre les contenu abusifs.</li>
          </ul>
        </Section>

        <Section title="8. Assistant IA — Disclaimers Obligatoires">
          <p className="font-semibold text-orange-700 text-sm bg-orange-50 p-3 rounded mb-3">
            ⚠️ IMPORTANT : Les contenus générés par IA ne sont PAS des conseils professionnels.
          </p>
          <ul className="list-disc pl-6 space-y-2">
            <li>L'assistant IA est un outil d'aide à la navigation UNIQUEMENT. Ses suggestions sont générées automatiquement.</li>
            <li>OXCAR ne garantit pas l'exactitude, la pertinence, l'exhaustivité ou l'actualité des contenus IA.</li>
            <li>NE PAS utiliser les suggestions IA seul pour des décisions critiques (juridiques, financières, médicales, techniques).</li>
            <li>Consultez toujours un expert qualifié (avocat, comptable, ingénieur) avant actions importantes.</li>
            <li>L'IA peut contenir des erreurs, biais, informations obsolètes ou hallucinations.</li>
            <li>Les données de conversation sont utilisées pour améliorer le service, conformément à notre politique de confidentialité.</li>
            <li>OXCAR décline toute responsabilité pour les pertes, dommages ou préjudices résultant de l'utilisation de l'IA.</li>
          </ul>
        </Section>

        <Section title="9. Obligations des Utilisateurs et Conformité Légale">
          <p className="font-semibold text-slate-700 mb-3">L'utilisateur accepte de :</p>
          <ul className="list-disc pl-6 space-y-2">
            <li>Ne pas publier de contenu illégal, frauduleux, trompeur, haineux ou contraire aux bonnes mœurs.</li>
            <li>Respecter les droits des tiers (propriété intellectuelle, données personnelles, image, vie privée).</li>
            <li>Ne pas utiliser la plateforme pour le spam, harcèlement, escroquerie, usurpation d'identité ou démarchage abusif.</li>
            <li>Ne pas proposer de services ou produits dont la vente est réglementée sans posséder les autorisations requises.</li>
            <li>Se conformer à la législation applicable dans son pays (impôts, douanes, droit du travail, etc.).</li>
            <li>Signaler à OXCAR tout contenu abusif, frauduleux ou illégal.</li>
            <li>Verifier que le contenu et activités respectent les réglementations locales (transports, alimentaire, santé, etc.).</li>
          </ul>
        </Section>

        <Section title="10. Protection des Données et Confidentialité">
           <p className="font-semibold mb-2">OXCAR s'engage à protéger vos données personnelles conformément aux lois applicables (RGPD, lois locales).</p>
          <ul className="list-disc pl-6 space-y-2">
            <li>Les données sont utilisées pour le fonctionnement, l'amélioration et la personnalisation des services.</li>
            <li>Les données ne sont jamais vendues ou louées à des tiers à des fins commerciales.</li>
            <li>Nos partenaires techniques (hébergement, paiement) se conforment à la protection des données.</li>
            <li>Vous avez le droit d'accéder, rectifier ou supprimer vos données via support@oxcar.app.</li>
            <li>OXCAR peut conserver certaines données pour les obligations légales ou résolution de litiges.</li>
          </ul>
        </Section>

        <Section title="11. Propriété Intellectuelle">
           <p>Le contenu de la plateforme (logo, design, code, interface) appartient à OXCAR et est protégé par la loi. Les utilisateurs conservent les droits sur leurs publications, mais accordent à OXCAR une licence gratuite et mondiale pour afficher et distribuer le contenu dans le cadre du fonctionnement de la plateforme.</p>
         </Section>

        <Section title="12. Limitation de Responsabilité et Exonération">
          <p className="font-semibold text-red-700 mb-3">
            ⚠️ OXCAR n'assume AUCUNE responsabilité pour :
          </p>
          <ul className="list-disc pl-6 space-y-1 text-sm">
            <li>Les transactions conclues entre utilisateurs</li>
            <li>La qualité, légalité ou authenticité des annonces publiées</li>
            <li>Les comportements, actions ou omissions des autres utilisateurs</li>
            <li>Les accidents, blessures, vols, pertes ou dommages lors d'une transaction</li>
            <li>Les erreurs ou inexactitudes d'informations publiées par les utilisateurs</li>
            <li>Les prestations de transport, artisanat ou services réalisées par des indépendants</li>
            <li>Les pertes financières, revenus perdus ou opportunités manquées</li>
            <li>Les interruptions, pannes ou défaillances techniques du service</li>
            <li>Les accès non autorisés, piratage ou vol de données</li>
            <li>Les contenus générés par IA et décisions basées sur ceux-ci</li>
            <li>Les dommages indirects, accidentels, consécutifs ou spéciaux</li>
          </ul>
          <p className="mt-3 text-sm font-semibold text-slate-700">
            En utilisant OXCAR, vous acceptez d'assumer tous les risques liés à votre utilisation de la plateforme.
          </p>
        </Section>

        <Section title="13. Modification des CGU">
           <p>OXCAR peut modifier les présentes CGU à tout moment. Les modifications seront annoncées par notification ou email avec délai de 30 jours avant application. La poursuite de l'utilisation de la plateforme après modification vaut acceptation des nouvelles CGU.</p>
         </Section>

        <Section title="14. Droit Applicable et Juridiction">
          <p className="mb-2">Les présentes CGU sont régies par les lois applicables en Côte d'Ivoire et en Afrique de l'Ouest.</p>
          <p className="text-sm text-slate-600">Tout litige sera soumis aux juridictions compétentes. En cas de différend, les parties s'engagent à privilégier la médiation amiable avant tout recours judiciaire.</p>
        </Section>

        <Section title="15. Contact et Support">
          <p className="mb-3">Pour toute question juridique, réclamation ou demande de médiation :</p>
          <div className="bg-gray-50 rounded-lg p-4 text-sm space-y-1">
            <p><strong>OXCAR — Plateforme opérée par IRISFUNDGROUP</strong></p>
            <p><strong>RCCM :</strong> CI-ABJ-03-2023-B12-02849</p>
            <p>Email : <a href="mailto:legal@oxcar.ci" className="text-orange-500 hover:underline">legal@oxcar.ci</a></p>
            <p>Délai de réponse : sous 72 heures ouvrées</p>
          </div>
        </Section>

      </div>

      <div className="mt-10 p-4 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 text-center font-semibold">
        <p className="mb-2">🔒 EN UTILISANT OXCAR (opérée par IRISFUNDGROUP - RCCM : CI-ABJ-03-2023-B12-02849), VOUS ACCEPTEZ :</p>
        <p>Que OXCAR est une plateforme technologique de mise en relation SANS responsabilité légale pour les transactions, accidents ou litiges entre utilisateurs. Vous êtes seul responsable de vérifier l'identité, les qualifications et la légalité de vos partenaires commerciaux.</p>
      </div>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-6">
      <h2 className="text-lg font-bold text-slate-800 mb-3">{title}</h2>
      <div className="text-slate-600 leading-relaxed text-sm space-y-2">{children}</div>
    </div>
  );
}
export default function Privacy() {
  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-slate-800 mb-2">Politique de Confidentialité</h1>
      <p className="text-slate-500 mb-8">Dernière mise à jour : {new Date().toLocaleDateString('fr-FR')}</p>

      <div className="space-y-8">

        <Section title="1. Introduction">
           <p>OXCAR ("nous", "notre" ou "la plateforme") s'engage à protéger vos données personnelles. Cette politique de confidentialité explique comment nous collectons, utilisons, stockons et protégeons vos informations.</p>
         </Section>

        <Section title="2. Données que Nous Collectons">
          <p className="font-semibold text-slate-700 mb-2">Données d'inscription :</p>
          <ul className="list-disc pl-6 space-y-1 text-sm mb-3">
            <li>Nom complet, email, numéro de téléphone</li>
            <li>Adresse et localisation (pour services géolocalisés)</li>
            <li>Photo de profil (optionnel)</li>
          </ul>
          <p className="font-semibold text-slate-700 mb-2">Données transactionnelles :</p>
          <ul className="list-disc pl-6 space-y-1 text-sm">
            <li>Historique des achats, ventes et services</li>
            <li>Paiements (traités par nos partenaires)</li>
            <li>Évaluations et commentaires</li>
          </ul>
        </Section>

        <Section title="3. Comment Nous Utilisons Vos Données">
          <ul className="list-disc pl-6 space-y-2 text-sm">
            <li>Fournir et améliorer nos services</li>
            <li>Traiter les paiements et transactions</li>
            <li>Envoyer des notifications et mises à jour</li>
            <li>Détecter et prévenir les fraudes</li>
            <li>Analyser les tendances du marché via IA</li>
            <li>Respecter nos obligations légales</li>
          </ul>
        </Section>

        <Section title="4. Partage de Vos Données">
          <p className="mb-3">Vos informations de profil (nom, email, téléphone) sont visibles par les autres utilisateurs pour faciliter les transactions.</p>
          <p className="text-sm text-slate-600">Nous ne vendons jamais vos données à des tiers. Nous partageons uniquement avec :</p>
          <ul className="list-disc pl-6 space-y-1 text-sm mt-2">
            <li>Nos prestataires de paiement (GeniusPay, Stripe)</li>
            <li>Nos partenaires techniques d'hébergement</li>
            <li>Les autorités légales si requis par la loi</li>
          </ul>
        </Section>

        <Section title="5. Sécurité des Données">
          <p>Nous utilisons le chiffrement SSL/TLS pour protéger vos données en transit. Les données sensibles (mots de passe, tokens) sont hachées et jamais stockées en clair.</p>
          <p className="mt-3 text-sm text-slate-600">Malgré nos efforts, aucun système n'est 100% sécurisé. Signalez toute violation à : <strong>security@oxcar.app</strong></p>
        </Section>

        <Section title="6. Vos Droits">
          <p className="font-semibold text-slate-700 mb-2">Vous avez le droit de :</p>
          <ul className="list-disc pl-6 space-y-1 text-sm">
            <li>Accéder à vos données personnelles</li>
            <li>Rectifier les données inexactes</li>
            <li>Demander la suppression de vos données</li>
            <li>Obtenir une copie de vos données (portabilité)</li>
            <li>Retirer votre consentement à tout moment</li>
          </ul>
          <p className="mt-3 text-sm">Pour exercer ces droits : <strong>privacy@oxcar.app</strong></p>
        </Section>

        <Section title="7. Cookies et Suivi">
          <p>Nous utilisons des cookies pour améliorer votre expérience (préférences de langue, historique de navigation). Vous pouvez refuser les cookies dans les paramètres de votre navigateur.</p>
        </Section>

        <Section title="8. Données d'IA et Assistant">
          <p className="text-orange-700 bg-orange-50 p-3 rounded-lg text-sm font-semibold mb-3">
            Les conversations avec notre assistant IA sont enregistrées pour améliorer le service. Elles ne sont pas vendues et sont supprimables sur demande.
          </p>
        </Section>

        <Section title="9. Conservation des Données">
          <p>Nous conservons vos données tant que votre compte est actif. Après suppression, les données sont effacées dans les 30 jours, sauf si la loi exige leur conservation (fiscalité, litiges).</p>
        </Section>

        <Section title="10. Contact et Plaintes">
          <div className="bg-gray-50 rounded-lg p-4 text-sm space-y-2">
            <p><strong>Délégué à la Protection des Données :</strong></p>
            <p>Email : <a href="mailto:dpo@oxcar.app" className="text-orange-500 hover:underline">dpo@oxcar.app</a></p>
            <p>Délai de réponse : sous 30 jours</p>
            <p className="mt-3 text-xs text-slate-600">Vous pouvez aussi déposer plainte auprès des autorités de protection des données locales.</p>
          </div>
        </Section>

        <Section title="11. Modifications de Cette Politique">
          <p>Nous pouvons mettre à jour cette politique. Vous serez notifié des changements importants par email. La poursuite de l'utilisation vaut acceptation.</p>
        </Section>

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
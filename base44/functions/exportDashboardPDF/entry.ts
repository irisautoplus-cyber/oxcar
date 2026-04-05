import { jsPDF } from 'npm:jspdf@4.0.0';
import { createClientFromRequest } from 'npm:@base44/sdk@0.8.21';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const payload = await req.json();
    const { user_email, user_name, products, deliveries, revenue } = payload;

    // Verify ownership
    if (user.email !== user_email && user.role !== 'admin') {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Create PDF
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });

    // Colors
    const primaryColor = [59, 130, 246]; // blue-600
    const accentColor = [16, 185, 129]; // green-600
    const textColor = [30, 41, 59]; // slate-800
    const lightColor = [226, 232, 240]; // slate-200

    // Header
    doc.setFillColor(...primaryColor);
    doc.rect(0, 0, 210, 40, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.setFont(undefined, 'bold');
    doc.text('Tableau de Bord Vendeur', 15, 25);

    doc.setFontSize(10);
    doc.setFont(undefined, 'normal');
    doc.text(`Rapport généré le ${new Date().toLocaleDateString('fr-FR')}`, 15, 35);

    // User Info Section
    let yPos = 50;
    doc.setTextColor(...textColor);
    doc.setFontSize(12);
    doc.setFont(undefined, 'bold');
    doc.text('Informations du vendeur', 15, yPos);

    doc.setFontSize(10);
    doc.setFont(undefined, 'normal');
    yPos += 8;
    doc.text(`Nom: ${user_name}`, 15, yPos);
    yPos += 6;
    doc.text(`Email: ${user_email}`, 15, yPos);
    yPos += 10;

    // KPI Cards
    doc.setFontSize(12);
    doc.setFont(undefined, 'bold');
    doc.text('Statistiques clés', 15, yPos);
    yPos += 10;

    const kpis = [
      { label: 'Produits publiés', value: products },
      { label: 'Colis traités', value: deliveries },
      { label: 'Revenus générés', value: `${revenue.toLocaleString('fr-FR')} FCFA` },
    ];

    doc.setFontSize(10);
    kpis.forEach((kpi, idx) => {
      const xPos = 15 + idx * 60;
      
      // Background box
      doc.setFillColor(...lightColor);
      doc.rect(xPos, yPos - 5, 50, 20, 'F');
      
      // Border
      doc.setDrawColor(...primaryColor);
      doc.rect(xPos, yPos - 5, 50, 20);
      
      // Label
      doc.setTextColor(100, 116, 139); // slate-500
      doc.setFont(undefined, 'normal');
      doc.text(kpi.label, xPos + 3, yPos + 2);
      
      // Value
      doc.setTextColor(...textColor);
      doc.setFont(undefined, 'bold');
      doc.setFontSize(14);
      doc.text(String(kpi.value), xPos + 3, yPos + 12);
      doc.setFontSize(10);
    });

    yPos += 35;

    // Chart section placeholder
    doc.setTextColor(...textColor);
    doc.setFontSize(12);
    doc.setFont(undefined, 'bold');
    doc.text('Graphiques de performance', 15, yPos);
    yPos += 10;

    doc.setFontSize(10);
    doc.setFont(undefined, 'normal');
    doc.setTextColor(100, 116, 139);
    doc.text(
      'Les graphiques détaillés sont disponibles sur votre tableau de bord en ligne.',
      15,
      yPos,
      { maxWidth: 180 }
    );

    yPos += 15;

    // Summary table
    doc.setTextColor(...textColor);
    doc.setFontSize(12);
    doc.setFont(undefined, 'bold');
    doc.text('Résumé de l\'activité', 15, yPos);
    yPos += 8;

    // Table headers
    doc.setFontSize(10);
    doc.setFont(undefined, 'bold');
    doc.setFillColor(...primaryColor);
    doc.setTextColor(255, 255, 255);
    
    const headers = ['Métrique', 'Valeur'];
    const headerX = [15, 100];
    headers.forEach((header, idx) => {
      doc.text(header, headerX[idx], yPos);
    });
    
    yPos += 8;

    // Table rows
    const rows = [
      ['Produits publiés', String(products)],
      ['Colis traités', String(deliveries)],
      ['Revenus totaux', `${revenue.toLocaleString('fr-FR')} FCFA`],
      ['Taux de conversion', `${deliveries > 0 ? ((deliveries / (products || 1)) * 100).toFixed(1) : 0}%`],
    ];

    doc.setTextColor(...textColor);
    doc.setFont(undefined, 'normal');
    let altRow = false;
    
    rows.forEach((row) => {
      if (altRow) {
        doc.setFillColor(245, 248, 250); // slate-100
        doc.rect(15, yPos - 5, 180, 6, 'F');
      }
      
      doc.text(row[0], 15, yPos);
      doc.text(row[1], 100, yPos, { align: 'right' });
      yPos += 7;
      altRow = !altRow;
    });

    // Footer
    yPos = 270;
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184); // slate-400
    doc.text('Tableau de bord généré automatiquement par OXCAR', 15, yPos);
    doc.text(`Page 1 de 1`, 180, yPos, { align: 'right' });

    // Save PDF
    const pdfBuffer = doc.output('arraybuffer');
    
    // Upload to Base44 files (simulated - in real scenario, use base44.integrations.Core.UploadFile)
    const fileName = `dashboard-${user.email}-${Date.now()}.pdf`;
    
    // For now, return the PDF as base64
    const base64Pdf = btoa(String.fromCharCode(...new Uint8Array(pdfBuffer)));
    const dataUrl = `data:application/pdf;base64,${base64Pdf}`;

    return Response.json({
      success: true,
      file_url: dataUrl,
      file_name: fileName,
    });
  } catch (error) {
    console.error('PDF Export Error:', error);
    return Response.json(
      { error: 'Failed to generate PDF', details: error.message },
      { status: 500 }
    );
  }
});
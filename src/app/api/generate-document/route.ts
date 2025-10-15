
import { NextResponse } from 'next/server';
import { generateDocument } from '@/ai/flows/document-generator';
import { documentTypes, GenerateDocumentInputSchema } from '@/lib/document-types';
import { Packer, Document, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, AlignmentType } from 'docx';
import { z } from 'zod';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validation = GenerateDocumentInputSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: validation.error.formErrors },
        { status: 400 }
      );
    }

    const { documentType, customFields, language } = validation.data;
    
    const documentSchema = documentTypes[documentType].schema;
    const customFieldsValidation = documentSchema.safeParse(customFields);

    if (!customFieldsValidation.success) {
       return NextResponse.json(
        { error: `Invalid custom fields for document type: ${documentType}`, details: customFieldsValidation.error.formErrors },
        { status: 400 }
      );
    }

    const result = await generateDocument({
      documentType,
      customFields: customFieldsValidation.data,
      language,
    });
    
    let contentChildren: (Paragraph | Table)[] = [];
    
    if (documentType === 'repertorium' && customFields.repertoriumEntries) {
        contentChildren.push(new Paragraph({ children: [new TextRun({ text: result.content, font: 'Arial' })], spacing: { after: 240 } }));

        const table = new Table({
            columnWidths: [1000, 2000, 3500, 2000, 2000],
            width: { size: 10500, type: WidthType.DXA },
            rows: [
                new TableRow({
                    tableHeader: true,
                    children: [
                        new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "No.", font: 'Arial', bold: true })], alignment: AlignmentType.CENTER })] }),
                        new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Date", font: 'Arial', bold: true })], alignment: AlignmentType.CENTER })] }),
                        new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Document", font: 'Arial', bold: true })], alignment: AlignmentType.CENTER })] }),
                        new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Language", font: 'Arial', bold: true })], alignment: AlignmentType.CENTER })] }),
                        new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Client", font: 'Arial', bold: true })], alignment: AlignmentType.CENTER })] }),
                    ],
                }),
                ...customFields.repertoriumEntries.map((entry: any) => 
                    new TableRow({
                        children: [
                            new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: entry.number || '', font: 'Arial' })] })] }),
                            new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: entry.date || '', font: 'Arial' })] })] }),
                            new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: entry.document || '', font: 'Arial' })] })] }),
                            new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: entry.language || '', font: 'Arial' })] })] }),
                            new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: entry.client || '', font: 'Arial' })] })] }),
                        ],
                    })
                ),
            ],
        });
        contentChildren.push(table);
    } else {
        contentChildren = result.content.split('\n').map(p => new Paragraph({
              children: [new TextRun({ text: p, font: 'Arial' })],
              spacing: { after: 120 },
          }));
    }

    const doc = new Document({
      creator: 'LegiTrans AI',
      title: result.title,
      styles: {
        default: {
            document: { run: { font: "Arial" } },
        },
      },
      sections: [{
        properties: {},
        children: [
          new Paragraph({
            children: [ new TextRun({ text: result.title, bold: true, size: 32, font: 'Arial' }) ],
            spacing: { after: 240 },
            alignment: AlignmentType.CENTER,
          }),
          new Paragraph({ text: '', spacing: { after: 240 } }),
          ...contentChildren
        ],
      }],
    });

    const buffer = await Packer.toBuffer(doc);
    const docxBase64 = buffer.toString('base64');
    
    const previewContent = result.content;

    return NextResponse.json({
        preview: {
            title: result.title,
            content: previewContent,
        },
        file: {
            name: `${result.title.replace(/\s+/g, '_')}.docx`,
            data: docxBase64,
            mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        }
    });

  } catch (error) {
    console.error('Error in generate-document API:', error);
    const errorMessage = error instanceof Error ? error.message : 'An internal server error occurred.';
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}

    
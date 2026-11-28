import { NextRequest, NextResponse } from 'next/server';
import { PDFDocument } from 'pdf-lib';
import { outputMime, transformImage } from '../../utils/cfImages';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File;
    const format = formData.get('format') as string;

    if (!file || !format) {
      return NextResponse.json({ error: 'File and format are required' }, { status: 400 });
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: 'File size exceeds 10MB limit' }, { status: 400 });
    }

    if (format !== 'pdf' && !outputMime(format)) {
      return NextResponse.json({ error: 'Unsupported format' }, { status: 400 });
    }

    // PDF 转图片需要在服务端渲染 PDF，Workers 上没有可用的渲染环境（原 Vercel 版依赖的 OffscreenCanvas 在 Node 里同样不存在）
    if (file.type === 'application/pdf') {
      return NextResponse.json({ error: 'PDF to image is not supported' }, { status: 400 });
    }

    const buffer = new Uint8Array(await file.arrayBuffer());

    let convertedBuffer: Uint8Array;
    if (format === 'pdf') {
      // Convert image to PDF
      const pdfDoc = await PDFDocument.create();
      const page = pdfDoc.addPage();
      let image;
      if (file.type.startsWith('image/jpeg')) {
        image = await pdfDoc.embedJpg(buffer);
      } else if (file.type.startsWith('image/png')) {
        image = await pdfDoc.embedPng(buffer);
      } else {
        // Convert other image formats to PNG first
        image = await pdfDoc.embedPng(await transformImage(buffer, 'png'));
      }
      const { width, height } = image.scale(1);
      page.setSize(width, height);
      page.drawImage(image, {
        x: 0,
        y: 0,
        width: page.getWidth(),
        height: page.getHeight(),
      });
      convertedBuffer = await pdfDoc.save();
    } else {
      // Image to image conversion
      convertedBuffer = await transformImage(buffer, format);
    }

    return new Response(convertedBuffer as BodyInit, {
      status: 200,
      headers: {
        'Content-Type': format === 'pdf' ? 'application/pdf' : `image/${format}`,
        'Content-Disposition': `attachment; filename="converted.${format}"`,
      },
    });
  } catch (error) {
    console.error('Conversion error:', error);
    return NextResponse.json({ error: 'Conversion failed: ' + (error as Error).message }, { status: 500 });
  }
}

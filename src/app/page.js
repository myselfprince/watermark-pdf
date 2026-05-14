'use client'

import React, { useState, useEffect } from 'react';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';

export default function PdfWatermarkTool() {
  const [pdfFile, setPdfFile] = useState(null);
  const [text, setText] = useState('G4Gate');
  const [fontSize, setFontSize] = useState(48);
  const [opacity, setOpacity] = useState(0.25);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Handle PDF upload
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file && file.type === 'application/pdf') {
      setPdfFile(file);
    } else {
      alert('Please upload a valid PDF file.');
    }
  };

  // Process the PDF whenever inputs change
  useEffect(() => {
    const processPdf = async () => {
      if (!pdfFile) return;
      setIsProcessing(true);

      try {
        // 1. Read the uploaded PDF
        const arrayBuffer = await pdfFile.arrayBuffer();
        const pdfDoc = await PDFDocument.load(arrayBuffer);
        
        // 2. Embed a standard font to measure text width for exact centering
        const helveticaFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

        // 3. Loop through every page and apply watermark
        const pages = pdfDoc.getPages();
        for (const page of pages) {
          const { width, height } = page.getSize();
          
          // Calculate text dimensions to center it
          const textWidth = helveticaFont.widthOfTextAtSize(text, fontSize);
          const textHeight = helveticaFont.heightAtSize(fontSize);

          page.drawText(text, {
            x: width / 2 - textWidth / 2,
            y: height / 2 - textHeight / 2,
            size: fontSize,
            font: helveticaFont,
            color: rgb(0.5, 0.5, 0.5), // Gray color
            opacity: opacity,
          });
        }

        // 4. Save and create a preview URL
        const pdfBytes = await pdfDoc.save();
        const blob = new Blob([pdfBytes], { type: 'application/pdf' });
        
        // Clean up the old URL to prevent memory leaks
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        
        const url = URL.createObjectURL(blob);
        setPreviewUrl(url);

      } catch (error) {
        console.error("Error processing PDF:", error);
      } finally {
        setIsProcessing(false);
      }
    };

    processPdf();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pdfFile, text, fontSize, opacity]); 

  return (
    <div className="flex flex-col items-center p-8 bg-gray-50 min-h-screen font-sans">
      
      {/* Tool Header */}
      <div className="w-full max-w-4xl bg-white shadow-md rounded-lg p-6 mb-6 border border-gray-200">
        <div className="flex flex-wrap gap-6 items-center justify-between">
          
          <input 
            type="text" 
            value={text} 
            onChange={(e) => setText(e.target.value)}
            className="border p-2 rounded w-64 focus:ring-2 focus:ring-blue-500 outline-none text-black"
            placeholder="Watermark Text"
          />
          
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500 font-medium">Size:</span>
            <input 
              type="number" 
              value={fontSize} 
              onChange={(e) => setFontSize(Number(e.target.value))}
              className="border p-2 w-20 rounded text-black"
            />
          </div>

          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-500 font-medium">Opacity:</span>
            <input 
              type="range" 
              min="0" max="1" step="0.05"
              value={opacity} 
              onChange={(e) => setOpacity(Number(e.target.value))}
              className="w-32 cursor-pointer"
            />
            <span className="text-sm font-mono text-gray-700 w-12">{(opacity * 100).toFixed(0)}%</span>
          </div>

          {/* Changed accept to PDF */}
          <div className="relative">
            <input 
              type="file" 
              onChange={handleFileChange} 
              className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer" 
              accept="application/pdf" 
            />
          </div>

        </div>
      </div>

      {/* Preview Section */}
      <div className="relative border-2 border-dashed border-gray-300 rounded-xl overflow-hidden bg-gray-200 flex items-center justify-center h-[600px] w-full max-w-4xl shadow-inner">
        {isProcessing && (
          <div className="absolute inset-0 bg-white/50 flex items-center justify-center z-10">
            <p className="text-blue-600 font-semibold animate-pulse">Processing PDF...</p>
          </div>
        )}

        {previewUrl ? (
          <iframe 
            src={`${previewUrl}#toolbar=0`} 
            className="w-full h-full border-none"
            title="PDF Preview"
          />
        ) : (
          <div className="text-center text-gray-400">
            <svg className="mx-auto h-12 w-12 text-gray-300 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <p>Upload a PDF file to see the preview</p>
          </div>
        )}
      </div>

      {previewUrl && (
        <a 
          href={previewUrl}
          download={`watermarked-${text}.pdf`}
          className="mt-8 bg-blue-600 text-white px-8 py-3 rounded-full font-semibold shadow-lg hover:bg-blue-700 hover:shadow-xl transition-all"
        >
          Download Watermarked PDF
        </a>
      )}
    </div>
  );
}
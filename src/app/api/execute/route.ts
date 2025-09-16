import { NextResponse } from 'next/server';
import mermaid from 'mermaid';
import { JSDOM } from 'jsdom';
import { Buffer } from 'buffer';

export async function POST(req: Request) {
  try {
    const { code, language, diagramCode, diagramType, prompt, type, text, voiceLang } = await req.json();

    if (type === 'compiler') {
      // ✅ Code Compilation (Piston API)
      if (!code || !language) {
        return NextResponse.json({ error: 'Missing code or language' }, { status: 400 });
      }

      const response = await fetch('https://emkc.org/api/v2/piston/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: language,
          version: '*',
          files: [{ content: code }],
        }),
      });

      const result = await response.json();
      return NextResponse.json(result);

    } else if (type === 'diagram') {
      // ✅ Mermaid Diagram Generation
      if (!diagramCode || !diagramType) {
        return NextResponse.json({ error: 'Missing diagram code or type' }, { status: 400 });
      }

      mermaid.initialize({ startOnLoad: false });

      const { window } = new JSDOM('<div id="container"></div>');
      const container = window.document.querySelector('#container');

      if (!container) {
        throw new Error('Container not found');
      }

      const { svg } = await mermaid.render('diagram', diagramCode, container);
      return NextResponse.json({ svg });

    } else if (type === 'image') {
      // ✅ Image Generation (Hugging Face API)
      if (!prompt) {
        return NextResponse.json({ error: 'Missing image prompt' }, { status: 400 });
      }

      const HF_TOKEN = process.env.NEXT_PUBLIC_HF_TOKEN;

      if (!HF_TOKEN) {
        return NextResponse.json(
          { error: 'Hugging Face token missing or invalid' },
          { status: 401 }
        );
      }

      const imageResponse = await fetch(
        'https://api-inference.huggingface.co/models/stabilityai/stable-diffusion-2',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${HF_TOKEN}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ inputs: prompt }),
        }
      );

      if (!imageResponse.ok) {
        const errorMessage = await imageResponse.text();
        throw new Error(`Image generation failed: ${errorMessage}`);
      }

      const imageBuffer = await imageResponse.arrayBuffer();
      const imageBase64 = Buffer.from(imageBuffer).toString('base64');

      return NextResponse.json({
        image: `data:image/png;base64,${imageBase64}`,
      });

    } else if (type === 'textToSpeech') {
      // ✅ Text-to-Speech using Google Translate TTS (Unofficial API)
      if (!text || !voiceLang) {
        return NextResponse.json({ error: 'Missing text or language' }, { status: 400 });
      }

      const ttsUrl = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(
        text
      )}&tl=${voiceLang}&client=tw-ob`;

      const audioResponse = await fetch(ttsUrl, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115 Safari/537.36',
        },
      });

      if (!audioResponse.ok) {
        const errorText = await audioResponse.text();
        throw new Error(`TTS generation failed: ${errorText}`);
      }

      const audioBuffer = await audioResponse.arrayBuffer();
      const audioBase64 = Buffer.from(audioBuffer).toString('base64');

      return NextResponse.json({
        audio: `data:audio/mp3;base64,${audioBase64}`,
      });

    } else {
      return NextResponse.json(
        { error: 'Invalid request type' },
        { status: 400 }
      );
    }
  } catch (error: any) {
    console.error('Error:', error);

    return NextResponse.json(
      { error: 'Execution, Diagram, Image, or TTS generation failed', details: error.message },
      { status: 500 }
    );
  }
}

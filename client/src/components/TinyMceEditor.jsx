import React, { useEffect, useRef, useState } from 'react';

let tinyLoadPromise = null;

function loadTinyMceScript() {
  if (typeof window === 'undefined') return Promise.resolve();
  if (window.tinymce) return Promise.resolve(window.tinymce);
  if (tinyLoadPromise) return tinyLoadPromise;

  tinyLoadPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector('script[data-vtm-tinymce="true"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(window.tinymce));
      existing.addEventListener('error', () => reject(new Error('Failed to load TinyMCE')));
      return;
    }
    const script = document.createElement('script');
    script.src = '/tinymce/tinymce.min.js';
    script.async = true;
    script.dataset.vtmTinymce = 'true';
    script.onload = () => resolve(window.tinymce);
    script.onerror = () => {
      tinyLoadPromise = null;
      reject(new Error('Failed to load TinyMCE runtime.'));
    };
    document.head.appendChild(script);
  });

  return tinyLoadPromise;
}

export default function TinyMceEditor({
  value = '',
  onChange,
  theme = 'light',
  height = 460,
  editorId = 'vtm-blog-tinymce',
}) {
  const editorRef = useRef(null);
  const onChangeRef = useRef(onChange);
  const initialValueRef = useRef(value);
  const [loading, setLoading] = useState(true);
  const [loadErr, setLoadErr] = useState('');

  onChangeRef.current = onChange;

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadErr('');

    loadTinyMceScript()
      .then((tinymce) => {
        if (!active || !tinymce) return;
        const prev = tinymce.get(editorId);
        if (prev) prev.remove();

        tinymce.init({
          selector: `#${editorId}`,
          base_url: '/tinymce',
          suffix: '.min',
          height,
          menubar: 'file edit view insert format tools table',
          promotion: false,
          branding: false,
          statusbar: true,
          skin: theme === 'dark' ? 'oxide-dark' : 'oxide',
          content_css: theme === 'dark' ? 'dark' : 'default',
          plugins: [
            'advlist',
            'autolink',
            'lists',
            'link',
            'image',
            'charmap',
            'preview',
            'anchor',
            'searchreplace',
            'visualblocks',
            'code',
            'fullscreen',
            'insertdatetime',
            'media',
            'table',
            'wordcount',
          ],
          toolbar:
            'undo redo | blocks | bold italic underline strikethrough | forecolor backcolor | ' +
            'alignleft aligncenter alignright alignjustify | bullist numlist outdent indent | ' +
            'link image table blockquote code | removeformat preview fullscreen',
          content_style:
            "body { font-family: 'Plus Jakarta Sans', Inter, system-ui, sans-serif; font-size: 15px; line-height: 1.75; padding: 12px 16px; } " +
            'img { max-width: 100%; height: auto; border-radius: 10px; } ' +
            'blockquote { border-left: 4px solid #14b8a6; padding-left: 14px; margin: 16px 0; opacity: 0.9; }',
          automatic_uploads: true,
          images_upload_handler: (blobInfo) =>
            new Promise((resolve, reject) => {
              const blob = blobInfo.blob();
              if (blob.size > 450 * 1024) {
                reject(new Error('Image too large (max 450 KB for fast database loading). Use an image URL instead.'));
                return;
              }
              const reader = new FileReader();
              reader.onload = () => resolve(String(reader.result || ''));
              reader.onerror = () => reject(new Error('Could not read image file.'));
              reader.readAsDataURL(blob);
            }),
          setup: (editor) => {
            editorRef.current = editor;
            editor.on('init', () => {
              if (!active) return;
              editor.setContent(initialValueRef.current || '');
              setLoading(false);
            });
            const emitChange = () => {
              if (onChangeRef.current) {
                onChangeRef.current(editor.getContent());
              }
            };
            editor.on('Change KeyUp Undo Redo SetContent', emitChange);
          },
        });
      })
      .catch((err) => {
        if (active) {
          setLoadErr(err.message || 'TinyMCE failed to load.');
          setLoading(false);
        }
      });

    return () => {
      active = false;
      if (window.tinymce) {
        const inst = window.tinymce.get(editorId);
        if (inst) inst.remove();
      }
      editorRef.current = null;
    };
  }, [editorId, theme, height]);

  // Keep external updates (e.g., switching between blog posts) synced cleanly
  useEffect(() => {
    initialValueRef.current = value;
    const editor = editorRef.current;
    if (editor && editor.initialized) {
      const current = editor.getContent();
      if ((value || '') !== current) {
        editor.setContent(value || '');
      }
    }
  }, [value]);

  if (loadErr) {
    return (
      <div className="space-y-2">
        <p className="text-xs text-rose-500 font-semibold">
          {loadErr} (Fallback HTML editor active)
        </p>
        <textarea
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          rows={14}
          className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-3 text-sm font-mono outline-none"
        />
      </div>
    );
  }

  return (
    <div className="relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950">
      {loading && (
        <div className="p-6 text-xs text-slate-400 text-center">
          Loading TinyMCE Rich Text Editor...
        </div>
      )}
      <textarea id={editorId} defaultValue={value} className="hidden" />
    </div>
  );
}

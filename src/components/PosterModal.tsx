import { useEffect } from 'react';

interface PosterModalProps {
  isOpen: boolean;
  imageSrc: string;
  title: string;
  downloadName: string;
  onClose: () => void;
}

export function PosterModal({
  isOpen,
  imageSrc,
  title,
  downloadName,
  onClose,
}: PosterModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="poster-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="poster-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="poster-modal-sheet">
        <div className="poster-modal-head">
          <h2 id="poster-modal-title" className="poster-modal-title">
            {title}
          </h2>
          <div className="poster-modal-actions">
            <a
              id="download-poster-link"
              className="poster-download-btn"
              href={imageSrc}
              download={downloadName}
            >
              保存高清长海报 ↓
            </a>
            <button
              id="close-poster-btn"
              type="button"
              className="poster-close-btn"
              aria-label="关闭长海报预览"
              onClick={onClose}
            >
              关闭 ×
            </button>
          </div>
        </div>
        <div className="poster-modal-body">
          <img src={imageSrc} alt={title} className="poster-preview-img" />
        </div>
      </div>
    </div>
  );
}

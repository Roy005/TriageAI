import { useState, useCallback, useRef, type DragEvent, type ChangeEvent } from 'react';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import CameraAltIcon from '@mui/icons-material/CameraAlt';
import DeleteIcon from '@mui/icons-material/Delete';
import ImageIcon from '@mui/icons-material/Image';
import '../index.css';

interface ImageUploadProps {
    onImagesChange: (files: File[]) => void;
    maxImages?: number;
}

interface ImagePreview {
    file: File;
    url: string;
    id: string;
}

export default function ImageUpload({ onImagesChange, maxImages = 3 }: ImageUploadProps) {
    const [images, setImages] = useState<ImagePreview[]>([]);
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const processFiles = useCallback((files: FileList | File[]) => {
        const fileArray = Array.from(files);
        const imageFiles = fileArray.filter(file => file.type.startsWith('image/'));
        const remainingSlots = maxImages - images.length;
        const filesToAdd = imageFiles.slice(0, remainingSlots);

        const newPreviews: ImagePreview[] = filesToAdd.map(file => ({
            file,
            url: URL.createObjectURL(file),
            id: `${file.name}-${Date.now()}-${Math.random()}`,
        }));

        const updatedImages = [...images, ...newPreviews];
        setImages(updatedImages);
        onImagesChange(updatedImages.map(img => img.file));
    }, [images, maxImages, onImagesChange]);

    const handleDragOver = useCallback((e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback((e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(false);
    }, []);

    const handleDrop = useCallback((e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(false);
        if (e.dataTransfer.files) {
            processFiles(e.dataTransfer.files);
        }
    }, [processFiles]);

    const handleFileSelect = useCallback((e: ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            processFiles(e.target.files);
        }
    }, [processFiles]);

    const removeImage = useCallback((id: string) => {
        const imageToRemove = images.find(img => img.id === id);
        if (imageToRemove) {
            URL.revokeObjectURL(imageToRemove.url);
        }
        const updatedImages = images.filter(img => img.id !== id);
        setImages(updatedImages);
        onImagesChange(updatedImages.map(img => img.file));
    }, [images, onImagesChange]);

    const openFilePicker = useCallback(() => {
        fileInputRef.current?.click();
    }, []);

    return (
        <div className="image-upload glass-card p-6">
            <h3 style={{ marginBottom: 'var(--space-4)', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                <CameraAltIcon style={{ color: 'var(--accent-primary)' }} />
                Visual Documentation
                <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-muted)', fontWeight: 400 }}>
                    (Optional)
                </span>
            </h3>

            {/* Drop Zone */}
            {images.length < maxImages && (
                <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={openFilePicker}
                    style={{
                        border: `2px dashed ${isDragging ? 'var(--accent-primary)' : 'var(--glass-border)'}`,
                        borderRadius: 'var(--radius-xl)',
                        padding: 'var(--space-8)',
                        textAlign: 'center',
                        cursor: 'pointer',
                        transition: 'all var(--transition-base)',
                        background: isDragging ? 'rgba(99, 102, 241, 0.1)' : 'var(--bg-tertiary)',
                    }}
                >
                    <CloudUploadIcon
                        style={{
                            fontSize: '48px',
                            color: isDragging ? 'var(--accent-primary)' : 'var(--text-muted)',
                            marginBottom: 'var(--space-3)',
                        }}
                    />
                    <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--space-2)' }}>
                        Drag & drop images here, or click to select
                    </p>
                    <p style={{ color: 'var(--text-muted)', fontSize: 'var(--font-size-sm)' }}>
                        Upload wound photos, rashes, or visible injuries
                    </p>
                    <p style={{ color: 'var(--text-muted)', fontSize: 'var(--font-size-xs)', marginTop: 'var(--space-2)' }}>
                        {images.length}/{maxImages} images uploaded
                    </p>
                </div>
            )}

            {/* Hidden File Input */}
            <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleFileSelect}
                style={{ display: 'none' }}
            />

            {/* Image Previews */}
            {images.length > 0 && (
                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
                        gap: 'var(--space-4)',
                        marginTop: 'var(--space-4)',
                    }}
                >
                    {images.map((image) => (
                        <div
                            key={image.id}
                            className="image-preview"
                            style={{
                                position: 'relative',
                                borderRadius: 'var(--radius-lg)',
                                overflow: 'hidden',
                                aspectRatio: '1',
                                background: 'var(--bg-tertiary)',
                            }}
                        >
                            <img
                                src={image.url}
                                alt="Preview"
                                style={{
                                    width: '100%',
                                    height: '100%',
                                    objectFit: 'cover',
                                }}
                            />
                            <div
                                style={{
                                    position: 'absolute',
                                    inset: 0,
                                    background: 'linear-gradient(to top, rgba(0,0,0,0.6), transparent)',
                                    opacity: 0,
                                    transition: 'opacity var(--transition-fast)',
                                }}
                                className="image-overlay"
                            />
                            <button
                                onClick={() => removeImage(image.id)}
                                className="btn btn-danger btn-icon"
                                style={{
                                    position: 'absolute',
                                    top: 'var(--space-2)',
                                    right: 'var(--space-2)',
                                    width: '32px',
                                    height: '32px',
                                    padding: 0,
                                }}
                            >
                                <DeleteIcon fontSize="small" />
                            </button>
                            <div
                                style={{
                                    position: 'absolute',
                                    bottom: 0,
                                    left: 0,
                                    right: 0,
                                    padding: 'var(--space-2)',
                                    background: 'linear-gradient(to top, rgba(0,0,0,0.8), transparent)',
                                }}
                            >
                                <p style={{
                                    fontSize: 'var(--font-size-xs)',
                                    color: 'white',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap',
                                }}>
                                    {image.file.name}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Image Type Hints */}
            <div
                style={{
                    marginTop: 'var(--space-4)',
                    display: 'flex',
                    gap: 'var(--space-3)',
                    flexWrap: 'wrap',
                }}
            >
                {['Wounds', 'Skin Conditions', 'Swelling', 'Discoloration'].map((type) => (
                    <span
                        key={type}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 'var(--space-1)',
                            fontSize: 'var(--font-size-xs)',
                            color: 'var(--text-muted)',
                            padding: 'var(--space-1) var(--space-2)',
                            background: 'var(--bg-tertiary)',
                            borderRadius: 'var(--radius-full)',
                        }}
                    >
                        <ImageIcon fontSize="small" />
                        {type}
                    </span>
                ))}
            </div>
        </div>
    );
}

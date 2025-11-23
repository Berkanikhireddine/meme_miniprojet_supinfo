class MemeGenerator {
    constructor() {
        this.canvas = document.getElementById('memeCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.image = null;
        this.topText = '';
        this.bottomText = '';
        
        this.initializeEventListeners();
        this.setDefaultCanvas();
    }

    initializeEventListeners() {
        // تحميل الصورة
        const uploadArea = document.getElementById('uploadArea');
        const imageUpload = document.getElementById('imageUpload');

        uploadArea.addEventListener('click', () => imageUpload.click());
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.style.borderColor = '#667eea';
            uploadArea.style.background = '#e2e8f0';
        });
        
        uploadArea.addEventListener('dragleave', () => {
            uploadArea.style.borderColor = '#cbd5e0';
            uploadArea.style.background = '#f8fafc';
        });
        
        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.style.borderColor = '#cbd5e0';
            uploadArea.style.background = '#f8fafc';
            
            const file = e.dataTransfer.files[0];
            if (file && file.type.startsWith('image/')) {
                this.loadImage(file);
            }
        });

        imageUpload.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                this.loadImage(file);
            }
        });

        // عناصر التحكم في النص
        document.getElementById('topText').addEventListener('input', (e) => {
            this.topText = e.target.value;
            this.drawMeme();
        });

        document.getElementById('bottomText').addEventListener('input', (e) => {
            this.bottomText = e.target.value;
            this.drawMeme();
        });

        // عناصر التحكم في التنسيق
        document.getElementById('textColor').addEventListener('input', () => this.drawMeme());
        document.getElementById('fontSize').addEventListener('input', () => this.drawMeme());
        document.getElementById('fontFamily').addEventListener('change', () => this.drawMeme());

        // الأزرار
        document.getElementById('generateBtn').addEventListener('click', () => this.drawMeme());
        document.getElementById('downloadBtn').addEventListener('click', () => this.downloadMeme());
        document.getElementById('shareBtn').addEventListener('click', () => this.openShareModal());
        document.getElementById('saveBtn').addEventListener('click', () => this.saveToGallery());

        // Modal events
        const modal = document.getElementById('shareModal');
        const closeBtn = document.querySelector('.close');
        
        closeBtn.addEventListener('click', () => {
            modal.style.display = 'none';
        });

        window.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.style.display = 'none';
            }
        });

        // زر النسخ
        document.querySelector('.share-btn.copy').addEventListener('click', () => {
            this.copyToClipboard();
        });
    }

    setDefaultCanvas() {
        this.canvas.width = 500;
        this.canvas.height = 500;
        this.ctx.fillStyle = '#f8fafc';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        this.ctx.fillStyle = '#cbd5e0';
        this.ctx.font = '20px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('قم بتحميل صورة لبدء إنشاء الميم', this.canvas.width / 2, this.canvas.height / 2);
    }

    loadImage(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            this.image = new Image();
            this.image.onload = () => {
                this.resizeCanvas();
                this.drawMeme();
            };
            this.image.src = e.target.result;
        };
        reader.readAsDataURL(file);
    }

    resizeCanvas() {
        const maxWidth = 500;
        const maxHeight = 500;
        
        let { width, height } = this.image;
        
        if (width > height) {
            if (width > maxWidth) {
                height *= maxWidth / width;
                width = maxWidth;
            }
        } else {
            if (height > maxHeight) {
                width *= maxHeight / height;
                height = maxHeight;
            }
        }
        
        this.canvas.width = width;
        this.canvas.height = height;
    }

    drawMeme() {
        if (!this.image) return;

        // مسح Canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // رسم الصورة
        this.ctx.drawImage(this.image, 0, 0, this.canvas.width, this.canvas.height);
        
        // إعدادات النص
        const fontSize = parseInt(document.getElementById('fontSize').value);
        const fontFamily = document.getElementById('fontFamily').value;
        const textColor = document.getElementById('textColor').value;
        
        this.ctx.font = `${fontSize}px ${fontFamily}`;
        this.ctx.fillStyle = textColor;
        this.ctx.strokeStyle = 'black';
        this.ctx.lineWidth = 3;
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'top';

        // رسم النص العلوي
        if (this.topText) {
            this.ctx.strokeText(this.topText, this.canvas.width / 2, 10);
            this.ctx.fillText(this.topText, this.canvas.width / 2, 10);
        }

        // رسم النص السفلي
        if (this.bottomText) {
            this.ctx.strokeText(this.bottomText, this.canvas.width / 2, this.canvas.height - fontSize - 10);
            this.ctx.fillText(this.bottomText, this.canvas.width / 2, this.canvas.height - fontSize - 10);
        }
    }

    downloadMeme() {
        if (!this.image) {
            alert('يرجى تحميل صورة أولاً');
            return;
        }

        const link = document.createElement('a');
        link.download = 'meme.png';
        link.href = this.canvas.toDataURL('image/png');
        link.click();
    }

    openShareModal() {
        if (!this.image) {
            alert('يرجى إنشاء ميم أولاً');
            return;
        }
        document.getElementById('shareModal').style.display = 'block';
    }

    saveToGallery() {
        if (!this.image) {
            alert('يرجى إنشاء ميم أولاً');
            return;
        }

        const memeData = {
            image: this.canvas.toDataURL('image/png'),
            topText: this.topText,
            bottomText: this.bottomText,
            timestamp: new Date().toISOString()
        };

        let gallery = JSON.parse(localStorage.getItem('memeGallery') || '[]');
        gallery.push(memeData);
        localStorage.setItem('memeGallery', JSON.stringify(gallery));

        alert('تم حفظ الميم في المعرض بنجاح!');
    }

    copyToClipboard() {
        if (!this.image) return;

        this.canvas.toBlob((blob) => {
            const item = new ClipboardItem({ 'image/png': blob });
            navigator.clipboard.write([item]).then(() => {
                alert('تم نسخ الميم إلى الحافظة بنجاح!');
            }).catch(err => {
                console.error('Failed to copy: ', err);
                alert('فشل نسخ الميم إلى الحافظة');
            });
        });
    }
}

// تهيئة التطبيق عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', () => {
    new MemeGenerator();
});
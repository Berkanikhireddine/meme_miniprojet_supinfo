class MemeGallery {
    constructor() {
        this.galleryContainer = document.getElementById('galleryContainer');
        this.emptyState = document.getElementById('emptyState');
        this.clearBtn = document.getElementById('clearGallery');
        
        this.initializeEventListeners();
        this.loadGallery();
    }

    initializeEventListeners() {
        this.clearBtn.addEventListener('click', () => this.clearGallery());
    }

    loadGallery() {
        const gallery = JSON.parse(localStorage.getItem('memeGallery') || '[]');
        
        if (gallery.length === 0) {
            this.showEmptyState();
            return;
        }

        this.hideEmptyState();
        this.renderGallery(gallery);
    }

    renderGallery(gallery) {
        this.galleryContainer.innerHTML = '';
        
        gallery.forEach((meme, index) => {
            const memeCard = this.createMemeCard(meme, index);
            this.galleryContainer.appendChild(memeCard);
        });
    }

    createMemeCard(meme, index) {
        const card = document.createElement('div');
        card.className = 'meme-card';
        
        const date = new Date(meme.timestamp).toLocaleDateString('ar-AR');
        
        card.innerHTML = `
            <img src="${meme.image}" alt="Meme" class="meme-image">
            <div class="meme-info">
                <div class="meme-text">
                    ${meme.topText ? `<p><strong>النص العلوي:</strong> ${meme.topText}</p>` : ''}
                    ${meme.bottomText ? `<p><strong>النص السفلي:</strong> ${meme.bottomText}</p>` : ''}
                </div>
                <div class="meme-date">تم الإنشاء: ${date}</div>
                <div class="meme-actions">
                    <button class="btn primary download-meme" data-index="${index}">تحميل</button>
                    <button class="btn danger delete-meme" data-index="${index}">حذف</button>
                </div>
            </div>
        `;
        
        // إضافة event listeners للأزرار
        card.querySelector('.download-meme').addEventListener('click', () => {
            this.downloadMeme(meme.image);
        });
        
        card.querySelector('.delete-meme').addEventListener('click', () => {
            this.deleteMeme(index);
        });
        
        return card;
    }

    downloadMeme(imageData) {
        const link = document.createElement('a');
        link.download = `meme-${Date.now()}.png`;
        link.href = imageData;
        link.click();
    }

    deleteMeme(index) {
        if (!confirm('هل أنت متأكد من أنك تريد حذف هذا الميم؟')) return;
        
        let gallery = JSON.parse(localStorage.getItem('memeGallery') || '[]');
        gallery.splice(index, 1);
        localStorage.setItem('memeGallery', JSON.stringify(gallery));
        
        this.loadGallery();
    }

    clearGallery() {
        if (!confirm('هل أنت متأكد من أنك تريد مسح جميع الميمات في المعرض؟')) return;
        
        localStorage.removeItem('memeGallery');
        this.loadGallery();
    }

    showEmptyState() {
        this.emptyState.style.display = 'block';
        this.galleryContainer.style.display = 'none';
    }

    hideEmptyState() {
        this.emptyState.style.display = 'none';
        this.galleryContainer.style.display = 'grid';
    }
}

// تهيئة المعرض عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', () => {
    new MemeGallery();
});
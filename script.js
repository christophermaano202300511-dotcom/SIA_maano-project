// Music Recommendation System - JavaScript

class MusicRecommendationSystem {
    constructor() {
        this.songs = this.loadFromStorage() || [];
        this.editingId = null;
        this.init();
    }

    init() {
        this.attachEventListeners();
        this.render();
    }

    attachEventListeners() {
        // Form submission
        document.getElementById('musicForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addOrUpdateMusic();
        });

        // Cancel edit button
        document.getElementById('cancelEditBtn').addEventListener('click', () => {
            this.cancelEdit();
        });

        // Filter and sort
        document.getElementById('genreFilter').addEventListener('change', () => {
            this.render();
        });

        document.getElementById('sortBy').addEventListener('change', () => {
            this.render();
        });

        // Recommendation button
        document.getElementById('recommendBtn').addEventListener('click', () => {
            this.getRecommendation();
        });
    }

    // Add or Update Music
    addOrUpdateMusic() {
        const title = document.getElementById('title').value.trim();
        const artist = document.getElementById('artist').value.trim();
        const genre = document.getElementById('genre').value;
        const year = parseInt(document.getElementById('year').value);
        const rating = parseFloat(document.getElementById('rating').value);
        const duration = parseFloat(document.getElementById('duration').value);

        if (!title || !artist || !genre) {
            alert('Please fill in all required fields');
            return;
        }

        if (this.editingId !== null) {
            // Update existing song
            const song = this.songs.find(s => s.id === this.editingId);
            if (song) {
                song.title = title;
                song.artist = artist;
                song.genre = genre;
                song.year = year;
                song.rating = rating;
                song.duration = duration;
                song.updatedAt = new Date().toISOString();
            }
            this.editingId = null;
            this.cancelEdit();
        } else {
            // Add new song
            const newSong = {
                id: Date.now(),
                title,
                artist,
                genre,
                year,
                rating,
                duration,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };
            this.songs.push(newSong);
        }

        this.saveToStorage();
        this.resetForm();
        this.render();
    }

    // Edit Music
    editMusic(id) {
        const song = this.songs.find(s => s.id === id);
        if (!song) return;

        // Populate form with song data
        document.getElementById('title').value = song.title;
        document.getElementById('artist').value = song.artist;
        document.getElementById('genre').value = song.genre;
        document.getElementById('year').value = song.year;
        document.getElementById('rating').value = song.rating;
        document.getElementById('duration').value = song.duration;

        // Show cancel button and change submit button text
        this.editingId = id;
        document.getElementById('cancelEditBtn').style.display = 'inline-block';
        document.querySelector('button[type="submit"]').textContent = 'Update Music';

        // Scroll to form
        document.querySelector('.form-section').scrollIntoView({ behavior: 'smooth' });
    }

    // Cancel Edit
    cancelEdit() {
        this.editingId = null;
        this.resetForm();
        document.getElementById('cancelEditBtn').style.display = 'none';
        document.querySelector('button[type="submit"]').textContent = 'Add Music';
    }

    // Delete Music
    deleteMusic(id) {
        if (confirm('Are you sure you want to delete this song?')) {
            this.songs = this.songs.filter(s => s.id !== id);
            this.saveToStorage();
            this.render();
        }
    }

    // Reset Form
    resetForm() {
        document.getElementById('musicForm').reset();
        this.editingId = null;
    }

    // Get Recommendation
    getRecommendation() {
        if (this.songs.length === 0) {
            alert('Please add some songs first!');
            return;
        }

        // Get filtered songs
        const genreFilter = document.getElementById('genreFilter').value;
        let filteredSongs = this.songs;

        if (genreFilter) {
            filteredSongs = this.songs.filter(s => s.genre === genreFilter);
        }

        if (filteredSongs.length === 0) {
            alert('No songs found in the selected genre!');
            return;
        }

        // Recommend song with highest rating
        const recommended = filteredSongs.reduce((prev, current) => {
            return prev.rating > current.rating ? prev : current;
        });

        alert(`🎵 We recommend: "${recommended.title}" by ${recommended.artist}\nGenre: ${recommended.genre} | Rating: ${recommended.rating}/5 ⭐`);
    }

    // Get Filtered and Sorted Songs
    getFilteredAndSortedSongs() {
        let filtered = [...this.songs];

        // Filter by genre
        const genreFilter = document.getElementById('genreFilter').value;
        if (genreFilter) {
            filtered = filtered.filter(s => s.genre === genreFilter);
        }

        // Sort
        const sortBy = document.getElementById('sortBy').value;
        switch (sortBy) {
            case 'recent':
                filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                break;
            case 'rating':
                filtered.sort((a, b) => b.rating - a.rating);
                break;
            case 'title':
                filtered.sort((a, b) => a.title.localeCompare(b.title));
                break;
            case 'artist':
                filtered.sort((a, b) => a.artist.localeCompare(b.artist));
                break;
        }

        return filtered;
    }

    // Render Music List
    render() {
        this.updateGenreFilter();
        this.updateStatistics();
        this.renderMusicList();
    }

    renderMusicList() {
        const musicList = document.getElementById('musicList');
        const filteredSongs = this.getFilteredAndSortedSongs();

        if (filteredSongs.length === 0) {
            musicList.innerHTML = '<p class="empty-message">No songs found. Add a song to get started!</p>';
            return;
        }

        musicList.innerHTML = filteredSongs.map(song => `
            <div class="music-card">
                <div class="music-header">
                    <h3>${this.escapeHtml(song.title)}</h3>
                    <span class="genre-badge">${song.genre}</span>
                </div>
                <div class="music-body">
                    <p><strong>Artist:</strong> ${this.escapeHtml(song.artist)}</p>
                    <p><strong>Year:</strong> ${song.year}</p>
                    <p><strong>Duration:</strong> ${song.duration} min</p>
                    <p class="rating">⭐ Rating: ${song.rating}/5</p>
                </div>
                <div class="music-actions">
                    <button class="btn btn-small btn-edit" onclick="musicSystem.editMusic(${song.id})">Edit</button>
                    <button class="btn btn-small btn-delete" onclick="musicSystem.deleteMusic(${song.id})">Delete</button>
                </div>
            </div>
        `).join('');
    }

    // Update Genre Filter
    updateGenreFilter() {
        const genreFilter = document.getElementById('genreFilter');
        const currentValue = genreFilter.value;

        // Get unique genres
        const genres = [...new Set(this.songs.map(s => s.genre))].sort();

        // Build options
        let options = '<option value="">All Genres</option>';
        genres.forEach(genre => {
            options += `<option value="${genre}">${genre}</option>`;
        });

        genreFilter.innerHTML = options;
        genreFilter.value = currentValue;
    }

    // Update Statistics
    updateStatistics() {
        const totalSongs = this.songs.length;
        const totalGenres = new Set(this.songs.map(s => s.genre)).size;
        const avgRating = totalSongs > 0
            ? (this.songs.reduce((sum, s) => sum + s.rating, 0) / totalSongs).toFixed(1)
            : 0;

        document.getElementById('totalSongs').textContent = totalSongs;
        document.getElementById('totalGenres').textContent = totalGenres;
        document.getElementById('avgRating').textContent = avgRating;
    }

    // Local Storage
    saveToStorage() {
        localStorage.setItem('musicRecommendationSystem', JSON.stringify(this.songs));
    }

    loadFromStorage() {
        const data = localStorage.getItem('musicRecommendationSystem');
        return data ? JSON.parse(data) : null;
    }

    // Escape HTML to prevent XSS
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize system
let musicSystem;
document.addEventListener('DOMContentLoaded', () => {
    musicSystem = new MusicRecommendationSystem();
});

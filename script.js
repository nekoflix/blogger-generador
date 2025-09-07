// CÓDIGO JAVASCRIPT PARA ALOJAR EN GITHUB GIST

(function() {
    const tmdbApiKey = "21927d30608f1b684ac5714539d8c8e2";

    // Función principal que se ejecuta cuando el HTML está listo
    function initializeGenerator() {
        const searchBtn = document.getElementById('searchButton');
        const copyBtn = document.getElementById('copyButton');

        if (searchBtn) {
            searchBtn.addEventListener('click', searchContent);
        }
        if (copyBtn) {
            copyBtn.addEventListener('click', copyHtml);
        }
    }

    async function searchContent() {
        const query = document.getElementById('searchQuery').value;
        if (!query) {
            alert("Por favor, escribe un término de búsqueda.");
            return;
        }
        const type = document.getElementById('searchType').value;
        const resultsDiv = document.getElementById('results');
        resultsDiv.innerHTML = 'Buscando...';

        const url = type === 'anime'
            ? `https://api.jikan.moe/v4/anime?q=${encodeURIComponent(query)}&limit=10`
            : `https://api.themoviedb.org/3/search/${type}?api_key=${tmdbApiKey}&language=es-ES&query=${encodeURIComponent(query)}`;

        try {
            const response = await fetch(url);
            if (!response.ok) throw new Error(`Error de red: ${response.status}`);
            const data = await response.json();
            displayResults(data, type);
        } catch (error) {
            resultsDiv.innerHTML = 'Error al buscar. Revisa la consola para más detalles.';
            console.error(error);
        }
    }

    function displayResults(data, type) {
        const resultsDiv = document.getElementById('results');
        resultsDiv.innerHTML = '';
        const items = type === 'anime' ? data.data : data.results;

        if (!items || items.length === 0) {
            resultsDiv.innerHTML = '<p>No se encontraron resultados.</p>';
            return;
        }

        items.forEach(item => {
            const title = item.title || item.name;
            const year = (item.release_date || item.first_air_date || item.year || '').toString().substring(0, 4);
            const posterPath = item.poster_path || (item.images && item.images.jpg.image_url);
            const imageUrl = posterPath ? (type === 'anime' ? posterPath : `https://image.tmdb.org/t/p/w200${posterPath}`) : 'https://via.placeholder.com/60x90.png?text=No+Img';
            
            const itemDiv = document.createElement('div');
            itemDiv.className = 'result-item';
            itemDiv.innerHTML = `<img src="${imageUrl}" alt="Poster"> <div><strong>${title}</strong> (${year || 'N/A'})</div>`;
            
            itemDiv.onclick = () => generatePostHtml(item.id, type);
            resultsDiv.appendChild(itemDiv);
        });
    }

    async function generatePostHtml(id, type) {
        document.getElementById('outputHtml').value = 'Generando código...';
        
        const url = type === 'anime'
            ? `https://api.jikan.moe/v4/anime/${id}/full`
            : `https://api.themoviedb.org/3/${type}/${id}?api_key=${tmdbApiKey}&language=es-ES`;

        try {
            const response = await fetch(url);
            if (!response.ok) throw new Error(`Error de red: ${response.status}`);
            const details = await response.json();
            const item = type === 'anime' ? details.data : details;
            
            const title = item.title || item.name;
            const overview = (item.synopsis || item.overview || 'Sinopsis no disponible.').replace(/\n/g, '<br>');
            const posterPath = item.poster_path || (item.images && item.images.jpg.large_image_url);
            const posterUrl = posterPath ? (type === 'anime' ? posterPath : `https://image.tmdb.org/t/p/w500${posterPath}`) : 'https://via.placeholder.com/300x450.png?text=No+Img';

            const finalHtml = `
<div class="media-post" data-id="${id}" data-type="${type}">
<h2>${title}</h2>
<img src="${posterUrl}" alt="Poster de ${title}" style="max-width:300px; border-radius: 8px; box-shadow: 0 4px 8px rgba(0,0,0,0.2);">
<h3>Sinopsis</h3>
<p>${overview}</p>
<button class="track-button">Seguir este Título</button>
</div>`;
            document.getElementById('outputHtml').value = finalHtml.trim();
        } catch (error) {
            document.getElementById('outputHtml').value = 'Error al generar el HTML.';
            console.error(error);
        }
    }

    function copyHtml() {
        const textarea = document.getElementById('outputHtml');
        if (!textarea.value || textarea.value.startsWith('Generando')) {
            alert("Primero genera un código válido para copiar.");
            return;
        }
        navigator.clipboard.writeText(textarea.value).then(() => {
            alert('¡Código copiado al portapapeles!');
        }).catch(err => {
            console.error('Error al copiar:', err);
        });
    }
    
    // Inicia el script cuando el documento esté listo
    document.addEventListener('DOMContentLoaded', initializeGenerator);
})();
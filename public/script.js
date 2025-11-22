document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('shorten-form');
    const urlInput = document.getElementById('url-input');
    const submitBtn = document.getElementById('submit-btn');
    const formMessage = document.getElementById('form-message');
    const linksTable = document.getElementById('links-table');
    const linksBody = document.getElementById('links-body');
    const emptyState = document.getElementById('empty-state');
    const loadingState = document.getElementById('loading-state');
    const errorState = document.getElementById('error-state');
    const retryBtn = document.getElementById('retry-btn');
    const searchInput = document.getElementById('search-input');
    const sortSelect = document.getElementById('sort-select');

    let links = [];

    // Initial Load
    fetchLinks();

    // Event Listeners
    form.addEventListener('submit', handleFormSubmit);
    retryBtn.addEventListener('click', fetchLinks);
    searchInput.addEventListener('input', renderLinks);
    sortSelect.addEventListener('change', renderLinks);

    // Fetch Links
    async function fetchLinks() {
        showLoading(true);
        hideError();
        try {
            const res = await fetch('/api/links');
            if (!res.ok) throw new Error('Failed to fetch links');
            links = await res.json();
            renderLinks();
        } catch (err) {
            console.error(err);
            showError();
        } finally {
            showLoading(false);
        }
    }

    // Handle Form Submit
    async function handleFormSubmit(e) {
        e.preventDefault();
        const url = urlInput.value.trim();
        if (!url) return;

        setFormLoading(true);
        formMessage.textContent = '';
        formMessage.className = 'form-message';

        try {
            const res = await fetch('/api/links', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url })
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || 'Something went wrong');
            }

            // Success
            urlInput.value = '';
            showMessage('Link shortened successfully!', 'success');
            links.unshift(data); // Add new link to top
            renderLinks();
        } catch (err) {
            showMessage(err.message, 'error');
        } finally {
            setFormLoading(false);
        }
    }

    // Render Links
    function renderLinks() {
        let displayLinks = [...links];

        // Filter
        const searchTerm = searchInput.value.toLowerCase();
        if (searchTerm) {
            displayLinks = displayLinks.filter(link =>
                link.url.toLowerCase().includes(searchTerm) ||
                link.code.toLowerCase().includes(searchTerm)
            );
        }

        // Sort
        const sortValue = sortSelect.value;
        displayLinks.sort((a, b) => {
            if (sortValue === 'newest') return new Date(b.created_at || 0) - new Date(a.created_at || 0);
            if (sortValue === 'oldest') return new Date(a.created_at || 0) - new Date(b.created_at || 0);
            if (sortValue === 'clicks') return (b.total_clicks || 0) - (a.total_clicks || 0);
            return 0;
        });

        // Update UI
        linksBody.innerHTML = '';

        if (displayLinks.length === 0) {
            linksTable.classList.add('hidden');
            emptyState.classList.remove('hidden');
        } else {
            linksTable.classList.remove('hidden');
            emptyState.classList.add('hidden');

            displayLinks.forEach(link => {
                const row = document.createElement('tr');
                const shortUrl = `${window.location.origin}/${link.code}`;

                row.innerHTML = `
                    <td class="url-cell" title="${link.url}">${link.url}</td>
                    <td class="url-cell"><a href="${shortUrl}" target="_blank">${shortUrl}</a></td>
                    <td>${link.total_clicks || 0}</td>
                    <td class="actions-cell">
                        <button class="btn-icon copy" title="Copy" data-url="${shortUrl}">
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
                        </button>
                        <button class="btn-icon delete" title="Delete" data-code="${link.code}">
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                        </button>
                    </td>
                `;
                linksBody.appendChild(row);
            });

            // Attach listeners to new buttons
            document.querySelectorAll('.btn-icon.copy').forEach(btn => {
                btn.addEventListener('click', () => copyToClipboard(btn.dataset.url));
            });
            document.querySelectorAll('.btn-icon.delete').forEach(btn => {
                btn.addEventListener('click', () => deleteLink(btn.dataset.code));
            });
        }
    }

    // Actions
    async function copyToClipboard(text) {
        try {
            await navigator.clipboard.writeText(text);
            // Could add a toast here
            alert('Copied to clipboard!');
        } catch (err) {
            console.error('Failed to copy', err);
        }
    }

    async function deleteLink(code) {
        if (!confirm('Are you sure you want to delete this link?')) return;
        console.log('Deleting link:', code);

        try {
            const res = await fetch(`/api/links/${code}`, { method: 'DELETE' });
            console.log('Delete response:', res.status);
            if (!res.ok) throw new Error('Failed to delete');

            links = links.filter(l => l.code !== code);
            renderLinks();
        } catch (err) {
            console.error('Delete error:', err);
            alert('Error deleting link');
        }
    }

    // Helpers
    function showLoading(isLoading) {
        if (isLoading) {
            loadingState.classList.remove('hidden');
            linksTable.classList.add('hidden');
            emptyState.classList.add('hidden');
            errorState.classList.add('hidden');
        } else {
            loadingState.classList.add('hidden');
        }
    }

    function showError() {
        errorState.classList.remove('hidden');
        linksTable.classList.add('hidden');
        loadingState.classList.add('hidden');
        emptyState.classList.add('hidden');
    }

    function hideError() {
        errorState.classList.add('hidden');
    }

    function setFormLoading(isLoading) {
        submitBtn.disabled = isLoading;
        submitBtn.classList.toggle('loading', isLoading);
        urlInput.disabled = isLoading;
    }

    function showMessage(msg, type) {
        formMessage.textContent = msg;
        formMessage.className = `form-message ${type}`;
        setTimeout(() => {
            formMessage.textContent = '';
            formMessage.className = 'form-message';
        }, 3000);
    }
});

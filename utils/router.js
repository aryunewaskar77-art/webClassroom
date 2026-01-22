// Simple Router Utility
class Router {
    constructor() {
        this.routes = {};
        this.currentRoute = null;
        this.initialized = false;
    }

    init() {
        if (this.initialized) return;
        this.initialized = true;
        window.addEventListener('popstate', () => {
            this.handleRoute();
        });
    }

    register(path, handler) {
        this.routes[path] = handler;
    }

    navigate(path) {
        try {
            window.history.pushState({}, '', path);
        } catch (e) {
            console.warn('Navigation state update failed:', e);
        }
        this.handleRoute(path);
    }

    handleRoute(routePath) {
        let path = routePath || window.location.pathname || '/';

        // Handle index.html path for file protocol
        if (path.includes('index.html')) {
            path = '/';
        }

        // Normalize path (ensure it starts with /)
        if (!path.startsWith('/')) {
            path = '/' + path;
        }

        const handler = this.routes[path];

        if (handler) {
            this.currentRoute = path;
            handler();
        } else if (Object.keys(this.routes).length > 0) {
            // Only navigate to default if routes are registered and we're not already at root
            if (path !== '/') {
                this.navigate('/');
            }
        }
    }

    getCurrentRoute() {
        return this.currentRoute || window.location.pathname || '/';
    }
}

const router = new Router();


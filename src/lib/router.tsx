import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

interface RouterContextValue {
  path: string;
  hash: string;
  navigate: (to: string, opts?: { replace?: boolean; hash?: string }) => void;
}

const RouterContext = createContext<RouterContextValue>({
  path: '/',
  hash: '',
  navigate: () => {},
});

function normalizePath(raw: string): string {
  const clean = raw.split('?')[0].split('#')[0].replace(/\/+$/, '');
  return clean || '/';
}

function readHash(): string {
  return window.location.hash.replace(/^#/, '');
}

const SEO_META: Record<string, { title: string; description: string }> = {
  '/': {
    title: 'Maza Wok – Chinese & Thai Café | G-15 Islamabad',
    description:
      'Maza Wok is a Chinese and Thai café in G-15 Markaz, Islamabad. Enjoy fresh chow mein, fried rice, chicken momos, soups & gravies. Order via WhatsApp.',
  },
  '/menu': {
    title: 'Menu & Prices (PKR) | Maza Wok – G-15 Islamabad',
    description:
      'Browse the full Maza Wok menu with Single and Family prices in PKR: chicken momos, soups, Chinese gravies, Thai specials, chow mein, fish, prawns, and rice.',
  },
  '/order': {
    title: 'Order Online via WhatsApp | Maza Wok Islamabad',
    description:
      'Build your Maza Wok order for delivery, takeaway, or dine-in across G-15, G-13, G-14, and Gulberg Greens, and send it straight to our WhatsApp.',
  },
  '/about': {
    title: 'About Us | Maza Wok – Chinese & Thai Café',
    description:
      'Meet Maza Wok in RTA Plaza, G-15 Markaz, Islamabad — freshly tossed Chinese and Thai cooking in a warm teal, marble, and velvet dining room.',
  },
  '/gallery': {
    title: 'Photo Gallery | Maza Wok – G-15 Islamabad',
    description:
      'Explore photos of our flaming wok dishes, chicken momos, dynamite prawns, family spreads, and dining room in G-15 Markaz, Islamabad.',
  },
  '/reservations': {
    title: 'Reservations & Events | Maza Wok – G-15 Islamabad',
    description:
      'Request a table or group booking for family dinners, birthdays, and office lunches at Maza Wok, G-15 Markaz, Islamabad.',
  },
  '/contact': {
    title: 'Contact & Location | Maza Wok – RTA Plaza G-15',
    description:
      'Find Maza Wok at RTA Plaza, next to Punjab Milk Shop, G-15 Markaz, Islamabad. Call 0328-9780459 or 0318-5634400, get directions, or send an enquiry.',
  },
  '/privacy': {
    title: 'Privacy Policy & Terms | Maza Wok Islamabad',
    description:
      'Read Maza Wok privacy policy, delivery and refund terms, food allergen notice, and Google Maps end-user terms.',
  },
  '/admin': {
    title: 'Admin CMS | Maza Wok',
    description: 'Manage Maza Wok menu items, PKR prices, orders, reservations, and café settings.',
  },
};

function updateMetaTags(path: string): void {
  const entry = SEO_META[path] ?? {
    title: 'Page Not Found | Maza Wok',
    description: 'Return to Maza Wok – Chinese & Thai Café in G-15 Markaz, Islamabad.',
  };
  document.title = entry.title;

  const setMeta = (selector: string, attr: string, value: string) => {
    let el = document.querySelector<HTMLMetaElement>(selector);
    if (!el) {
      el = document.createElement('meta');
      const key = selector.includes('property=') ? 'property' : 'name';
      el.setAttribute(key, attr);
      document.head.appendChild(el);
    }
    el.content = value;
  };

  setMeta('meta[name="description"]', 'description', entry.description);
  setMeta('meta[property="og:title"]', 'og:title', entry.title);
  setMeta('meta[property="og:description"]', 'og:description', entry.description);
  setMeta('meta[property="og:url"]', 'og:url', window.location.origin + path);
  setMeta('meta[name="twitter:title"]', 'twitter:title', entry.title);
  setMeta('meta[name="twitter:description"]', 'twitter:description', entry.description);

  let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.appendChild(canonical);
  }
  canonical.href = window.location.origin + path;
}

export const RouterProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [path, setPath] = useState<string>(() => normalizePath(window.location.pathname));
  const [hash, setHash] = useState<string>(() => readHash());

  useEffect(() => {
    updateMetaTags(path);
  }, [path]);

  useEffect(() => {
    const sync = () => {
      setPath(normalizePath(window.location.pathname));
      setHash(readHash());
    };
    window.addEventListener('popstate', sync);
    window.addEventListener('hashchange', sync);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener('hashchange', sync);
    };
  }, []);

  useEffect(() => {
    if (!hash) return;
    const timer = window.setTimeout(() => {
      document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
    return () => window.clearTimeout(timer);
  }, [path, hash]);

  const navigate = useCallback((to: string, opts?: { replace?: boolean; hash?: string }) => {
    const target = normalizePath(to);
    const nextHash = (opts?.hash ?? '').replace(/^#/, '');
    const fullUrl = nextHash ? `${target}#${nextHash}` : target;
    const currentPath = normalizePath(window.location.pathname);
    const currentHash = readHash();

    if (opts?.replace) {
      window.history.replaceState(null, '', fullUrl);
    } else if (target !== currentPath || nextHash !== currentHash) {
      window.history.pushState(null, '', fullUrl);
    }

    setPath(target);
    setHash(nextHash);

    if (nextHash) {
      window.setTimeout(() => {
        document.getElementById(nextHash)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  return (
    <RouterContext.Provider value={{ path, hash, navigate }}>{children}</RouterContext.Provider>
  );
};

export function useRouter(): RouterContextValue {
  return useContext(RouterContext);
}

interface LinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  to: string;
  hash?: string;
}

export const Link: React.FC<LinkProps> = ({ to, hash, onClick, children, ...rest }) => {
  const { navigate } = useRouter();
  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onClick?.(e);
    navigate(to, { hash });
  };
  return (
    <a href={hash ? `${to}#${hash}` : to} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
};

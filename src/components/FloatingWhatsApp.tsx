import { buildWhatsAppLink } from '../lib/pricing';
import { useStore } from '../lib/StoreContext';

export function FloatingWhatsApp() {
  const { settings } = useStore();
  const href = buildWhatsAppLink(
    settings.whatsapp,
    'هاي ماكس | كل أناقتك في مكان واحد ✨ أرغب بالاستفسار عن المنتجات المتوفرة.'
  );

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`تواصل معنا عبر واتساب ${settings.phone}`}
      title={`تواصل عبر واتساب: ${settings.phone}`}
      className="no-print fixed bottom-5 right-5 z-40 group flex items-center gap-2.5 bg-[#25D366] hover:bg-[#1EB958] text-white h-14 px-4 rounded-full shadow-lg shadow-black/20 transition-all duration-200 hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-[#25D366] focus:ring-offset-2"
    >
      <svg
        viewBox="0 0 32 32"
        className="size-7 shrink-0 fill-current"
        aria-hidden="true"
      >
        <path d="M16.004 3C8.836 3 3 8.836 3 16.004c0 2.578.758 5.052 2.192 7.172L3.7 28.9l5.88-1.466A12.92 12.92 0 0 0 16.004 29C23.164 29 29 23.164 29 16.004 29 8.836 23.164 3 16.004 3Zm0 23.635a10.6 10.6 0 0 1-5.403-1.477l-.388-.23-3.49.87.93-3.4-.252-.402a10.606 10.606 0 0 1-1.631-5.64c0-5.87 4.77-10.64 10.634-10.64 5.87 0 10.64 4.77 10.64 10.64 0 5.87-4.77 10.28-10.64 10.28Zm5.833-7.97c-.32-.16-1.89-.933-2.183-1.04-.293-.107-.507-.16-.72.16-.214.32-.827 1.04-1.014 1.254-.187.213-.374.24-.694.08-.32-.16-1.35-.498-2.572-1.588-.95-.847-1.592-1.894-1.779-2.214-.187-.32-.02-.493.14-.652.144-.143.32-.373.48-.56.16-.187.213-.32.32-.533.107-.213.053-.4-.027-.56-.08-.16-.72-1.734-.987-2.374-.26-.624-.524-.54-.72-.55h-.613c-.214 0-.56.08-.854.4-.293.32-1.12 1.094-1.12 2.667 0 1.574 1.147 3.094 1.307 3.307.16.213 2.256 3.445 5.466 4.83.763.33 1.36.526 1.824.674.766.244 1.464.21 2.016.127.615-.092 1.89-.773 2.156-1.52.267-.746.267-1.386.187-1.52-.08-.133-.293-.213-.613-.373Z" />
      </svg>
      <span className="hidden sm:inline text-sm font-bold whitespace-nowrap">
        واتساب
      </span>
    </a>
  );
}

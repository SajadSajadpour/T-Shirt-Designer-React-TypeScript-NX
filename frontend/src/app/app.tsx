import { ReactNode, useEffect, useRef, useState } from 'react';
import html2canvas from 'html2canvas';
import { saveOrder, getOrder, getRates } from '../api';

type BentoCardProps = {
  title: string;
  rightHeader?: ReactNode;
  active: boolean;
  children: ReactNode;
  className?: string;
};

function BentoCard({ title, rightHeader, active: _active, children, className }: BentoCardProps) {
  return (
    <div className={`relative h-full overflow-hidden rounded-2xl p-[4px] ${className || ''}`}>
      <div className="relative z-10 flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">{title}</h2>
          {rightHeader}
        </div>
        <div className="flex-1">{children}</div>
      </div>
    </div>
  );
}

export function App() {
  const [type, setType] = useState<'tshirt' | 'sweater'>('tshirt');
  const [color, setColor] = useState('black');
  const [material, setMaterial] = useState('light');
  const [text, setText] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [price, setPrice] = useState<number>(0);
  const [rates, setRates] = useState<{ CAD: number; USD: number; EUR: number } | null>(null);
  const [submittedOrder, setSubmittedOrder] = useState<any>(null);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  const summaryRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const order = await getOrder();
        setType(order.type);
        setColor(order.color);
        setMaterial(order.material);
        setText(order.text);
        setPrice(order.price);
        setSaved(true);
        setSubmittedOrder({ ...order, previewUrl: localStorage.getItem('previewImage') });
        const fetchedRates = await getRates();
        setRates(fetchedRates);
        const storedPreview = localStorage.getItem('previewImage');
        if (storedPreview) setPreviewUrl(storedPreview);
      } catch {
        console.log('No previous order found.');
      }
    };
    fetchOrder();
  }, []);

  useEffect(() => {
    if (saved) {
      const timer = setTimeout(() => {
        setSaved(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [saved]);

  const calculatePrice = () => {
    let base = 0;
    if (type === 'tshirt') {
      base = ['black', 'white'].includes(color) ? 16.95 : 18.95;
      if (material === 'heavy') base += 3;
    } else {
      base = ['black', 'white'].includes(color) ? 28.95 : 32.95;
    }
    if (text.length > 8) base += 5;
    if (image) base += 10;
    return parseFloat(base.toFixed(2));
  };

  const calculateBreakdown = () => {
    let base = 0;
    let materialFee = 0;
    let textFee = 0;
    let imageFee = 0;

    if (type === 'tshirt') {
      base = ['black', 'white'].includes(color) ? 16.95 : 18.95;
      if (material === 'heavy') materialFee = 3;
    } else {
      base = ['black', 'white'].includes(color) ? 28.95 : 32.95;
    }

    if (text.length > 8) textFee = 5;
    if (image) imageFee = 10;

    const total = parseFloat((base + materialFee + textFee + imageFee).toFixed(2));

    return { base, materialFee, textFee, imageFee, total };
  };

  const handleSubmit = async () => {
    setLoading(true);
    const total = calculatePrice();
    const order = {
      type,
      color,
      material,
      text,
      imageName: image?.name || null,
      price: total,
    };
    await saveOrder(order);
    const fetchedRates = await getRates();
    const preview = previewUrl;
    setSubmittedOrder({ ...order, previewUrl: preview });
    setRates(fetchedRates);
    setPrice(total);
    setSaved(true);
    setLoading(false);
  };

  const handleReset = async () => {
    const shouldReset = window.confirm('Start a new order?');
    if (!shouldReset) return;

    setSubmittedOrder(null);
    setType('tshirt');
    setColor('black');
    setMaterial('light');
    setText('');
    setPrice(0);
    setImage(null);
    setPreviewUrl(null);
    localStorage.removeItem('previewImage');
    setSaved(false);

    try {
      const fetchedRates = await getRates();
      setRates(fetchedRates);
    } catch {
      // Keep existing rates if refresh fails.
    }
  };

  const downloadImage = async () => {
    if (summaryRef.current) {
      const canvas = await html2canvas(summaryRef.current);
      const dataURL = canvas.toDataURL('image/jpeg');
      const link = document.createElement('a');
      link.href = dataURL;
      link.download = 'tshirt-order-summary.jpg';
      link.click();
    }
  };

  const handleRemoveImage = () => {
    setImage(null);
    setPreviewUrl(null);
    localStorage.removeItem('previewImage');
  };

  const breakdown = calculateBreakdown();
  const displayPrice = submittedOrder ? submittedOrder.price : breakdown.total;
  const typeLabel = type === 'tshirt' ? 'T-shirt' : 'Sweater';
  const customizeActive = !submittedOrder;
  const previewActive = !!submittedOrder;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-teal-50/60 text-slate-900">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 pb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">T-Shirt Designer</h1>
              <p className="mt-2 text-sm text-slate-500 sm:text-base">
                Craft premium apparel with instant pricing and a polished download-ready preview.
              </p>
            </div>
          </div>
        </div>

        {saved && (
          <div className="fixed right-6 top-6 z-50 rounded-xl border border-emerald-200/70 bg-white/80 px-4 py-3 text-sm text-emerald-700 shadow-lg backdrop-blur transition-all">
            Order saved successfully!
          </div>
        )}

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:items-stretch">
          <div className="h-full space-y-6">
            <BentoCard
              title="Customize"
              active={customizeActive}
              rightHeader={
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-medium text-teal-700">Live pricing</span>
                  {submittedOrder && (
                    <button
                      type="button"
                      onClick={handleReset}
                      className="rounded-full border border-slate-200 px-3 py-1 text-xs font-medium text-slate-600 transition-all hover:border-slate-300 hover:text-slate-800"
                    >
                      New Order
                    </button>
                  )}
                </div>
              }
            >
              <div className="mt-6 space-y-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <label htmlFor="type" className="text-sm font-medium text-slate-600">Type</label>
                    <select
                      id="type"
                      value={type}
                      onChange={(e) => setType(e.target.value as 'tshirt' | 'sweater')}
                      disabled={loading}
                      className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm shadow-sm transition-all focus:border-teal-400 focus:outline-none focus:ring-2 focus:ring-teal-400/40 disabled:cursor-not-allowed disabled:bg-slate-100"
                    >
                      <option value="tshirt">T-shirt</option>
                      <option value="sweater">Sweater</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="color" className="text-sm font-medium text-slate-600">Color</label>
                    <select
                      id="color"
                      value={color}
                      onChange={(e) => setColor(e.target.value)}
                      disabled={loading}
                      className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm shadow-sm transition-all focus:border-teal-400 focus:outline-none focus:ring-2 focus:ring-teal-400/40 disabled:cursor-not-allowed disabled:bg-slate-100"
                    >
                      <option value="black">Black</option>
                      <option value="white">White</option>
                      <option value="green">Green</option>
                      <option value="red">Red</option>
                      {type === 'sweater' && (
                        <>
                          <option value="pink">Pink</option>
                          <option value="yellow">Yellow</option>
                        </>
                      )}
                    </select>
                  </div>
                </div>

                {type === 'tshirt' && (
                  <div className="space-y-2">
                    <label htmlFor="material" className="text-sm font-medium text-slate-600">Material</label>
                    <select
                      id="material"
                      value={material}
                      onChange={(e) => setMaterial(e.target.value)}
                      disabled={loading}
                      className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm shadow-sm transition-all focus:border-teal-400 focus:outline-none focus:ring-2 focus:ring-teal-400/40 disabled:cursor-not-allowed disabled:bg-slate-100"
                    >
                      <option value="light">Light Cotton</option>
                      <option value="heavy">Heavy Cotton (+$3)</option>
                    </select>
                  </div>
                )}

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label htmlFor="custom-text" className="text-sm font-medium text-slate-600">Custom text</label>
                    <span className="text-xs text-slate-400">Max 16 characters</span>
                  </div>
                  <input
                    id="custom-text"
                    type="text"
                    placeholder="Add your message"
                    maxLength={16}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    disabled={loading}
                    className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm shadow-sm transition-all focus:border-teal-400 focus:outline-none focus:ring-2 focus:ring-teal-400/40 disabled:cursor-not-allowed disabled:bg-slate-100"
                  />
                  <div className="flex justify-end text-xs text-slate-400">{text.length}/16</div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="image-upload" className="text-sm font-medium text-slate-600">Upload image</label>
                  <div className="relative flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 px-4 py-6 text-center transition-all hover:border-teal-200">
                    <input
                      id="image-upload"
                      type="file"
                      accept="image/*"
                      data-testid="file-input"
                      disabled={loading}
                      onChange={(e) => {
                        const file = e.target.files?.[0] || null;
                        setImage(file);
                        if (file) {
                          const reader = new FileReader();
                          reader.onloadend = () => {
                            const base64 = reader.result as string;
                            setPreviewUrl(base64);
                            localStorage.setItem('previewImage', base64);
                          };
                          reader.readAsDataURL(file);
                        } else {
                          setPreviewUrl(null);
                          localStorage.removeItem('previewImage');
                        }
                      }}
                      className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                    />
                    <div className="space-y-2">
                      <div className="text-sm font-medium text-slate-700">Drop an image or click to browse</div>
                      <div className="text-xs text-slate-400">PNG, JPG up to a few MB</div>
                    </div>
                  </div>
                  {(image || previewUrl) && (
                    <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm">
                      <span className="truncate text-slate-600">{image?.name || 'Uploaded image'}</span>
                      <button
                        type="button"
                        onClick={handleRemoveImage}
                        disabled={loading}
                        className="text-xs font-medium text-rose-500 transition-all hover:text-rose-600 disabled:cursor-not-allowed"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>

                <button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 px-4 py-3 text-sm font-semibold text-white shadow-md transition-all hover:from-teal-600 hover:to-emerald-600 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {loading && (
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden="true" />
                  )}
                  {loading ? 'Submitting...' : 'Submit Order'}
                </button>
              </div>
            </BentoCard>
          </div>

          <div className="h-full self-stretch lg:sticky lg:top-6">
            <BentoCard
              title="Live Preview"
              active={previewActive}
              rightHeader={
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">{typeLabel}</span>
                  {type === 'tshirt' && (
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                      {material === 'heavy' ? 'Heavy' : 'Light'}
                    </span>
                  )}
                </div>
              }
            >
              <div ref={summaryRef} className="mt-6 space-y-6">
                <div className="relative mx-auto flex h-72 w-full max-w-sm items-center justify-center rounded-3xl border border-slate-200 bg-gradient-to-br from-white/90 to-slate-50">
                  <div
                    className="absolute inset-6 rounded-2xl shadow-inner"
                    style={{
                      backgroundColor: color,
                      opacity: 0.85,
                    }}
                  />
                  <div className="relative z-10 flex h-full w-full flex-col items-center justify-center gap-3 px-6 text-center">
                    <span className="rounded-full bg-white/80 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-slate-700">
                      {typeLabel}
                    </span>
                    <div className="max-w-[200px] text-sm font-semibold text-white drop-shadow">
                      {text ? text : 'Your custom text'}
                    </div>
                    {previewUrl && (
                      <img
                        src={previewUrl}
                        alt="Preview"
                        className="mt-1 max-h-24 max-w-[160px] rounded-lg border border-white/40 object-contain shadow"
                      />
                    )}
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200/60 bg-white/80 p-4 text-sm">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="font-semibold text-slate-700">Price breakdown</span>
                    <span className="text-xs text-slate-400">CAD</span>
                  </div>
                  <div className="space-y-2 text-slate-600">
                    <div className="flex items-center justify-between">
                      <span>Base price</span>
                      <span>${breakdown.base.toFixed(2)}</span>
                    </div>
                    {type === 'tshirt' && breakdown.materialFee > 0 && (
                      <div className="flex items-center justify-between">
                        <span>Heavy material</span>
                        <span>+${breakdown.materialFee.toFixed(2)}</span>
                      </div>
                    )}
                    {breakdown.textFee > 0 && (
                      <div className="flex items-center justify-between">
                        <span>Text length surcharge</span>
                        <span>+${breakdown.textFee.toFixed(2)}</span>
                      </div>
                    )}
                    {breakdown.imageFee > 0 && (
                      <div className="flex items-center justify-between">
                        <span>Image upload</span>
                        <span>+${breakdown.imageFee.toFixed(2)}</span>
                      </div>
                    )}
                    <div className="mt-3 border-t border-slate-200 pt-3 text-base font-semibold text-slate-800">
                      <div className="flex items-center justify-between">
                        <span>Total (CAD)</span>
                        <span>${displayPrice.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>

                  {rates && (
                    <div className="mt-4 grid gap-2 text-xs text-slate-500 sm:grid-cols-2">
                      <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
                        <span>USD</span>
                        <span>${(displayPrice * rates.USD).toFixed(2)}</span>
                      </div>
                      <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
                        <span>EUR</span>
                        <span>${(displayPrice * rates.EUR).toFixed(2)}</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {submittedOrder && (
                <button
                  onClick={downloadImage}
                  className="mt-6 flex w-full items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700 transition-all hover:border-emerald-300 hover:bg-emerald-100"
                >
                  Download Design as Image
                </button>
              )}
            </BentoCard>
          </div>
        </div>
      </div>
    </div>
  );
}

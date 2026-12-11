// AiConnectionSettings.tsx — "اتصال الذكاء الاصطناعي" panel for Settings.
// Render it INSIDE your existing parental gate. React + Tailwind + lucide-react.

import { useEffect, useState } from 'react';
import { ChevronDown, CheckCircle2, Eye, EyeOff, KeyRound, RefreshCw, Trash2 } from 'lucide-react';
import {
  deleteKey, getKeyMask, looksLikeApiKey, loadKey, saveKey, type KeySlot,
} from '../../services/keyVault';
import {
  GeminiError, getCachedModels, getModel, getUsage, refreshModels, setModel, testKey,
  type ModelInfo,
} from '../../services/geminiClient';

const SOFT_LIMIT = 200; // show a gentle warning after this many requests/month (adjust freely)

type Msg = { kind: 'ok' | 'error'; text: string } | null;

const errText = (e: unknown) =>
  e instanceof GeminiError ? e.message : 'حدث خطأ غير متوقع. حاول مرة أخرى.';

function Collapsible({ title, children, icon }: { title: string; children: React.ReactNode; icon?: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="flex w-full items-center gap-3 px-4 py-3 text-start font-semibold text-slate-800"
      >
        {icon}
        <span className="flex-1">{title}</span>
        <ChevronDown className={`h-5 w-5 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && <div className="border-t border-slate-200 px-4 py-3 text-sm leading-7 text-slate-700">{children}</div>}
    </div>
  );
}

function KeyField({ slot, label }: { slot: KeySlot; label: string }) {
  const [mask, setMask] = useState<string | null>(null);
  const [value, setValue] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [msg, setMsg] = useState<Msg>(null);

  const refreshMask = async () => setMask(await getKeyMask(slot));
  useEffect(() => { void refreshMask(); }, []);

  const onSave = async () => {
    if (!looksLikeApiKey(value)) {
      setMsg({ kind: 'error', text: 'المفتاح قصير أو يحتوي على مسافات. انسخه كاملاً من Google AI Studio.' });
      return;
    }
    setBusy(true);
    try {
      await saveKey(slot, value);
      setValue('');
      setShow(false);
      await refreshMask();
      setMsg({ kind: 'ok', text: 'تم حفظ المفتاح مشفّراً على هذا الجهاز.' });
    } catch {
      setMsg({ kind: 'error', text: 'تعذّر حفظ المفتاح على هذا الجهاز.' });
    } finally {
      setBusy(false);
    }
  };

  const onTest = async () => {
    setBusy(true);
    setMsg(null);
    try {
      const key = value.trim() || (await loadKey(slot));
      if (!key) throw new GeminiError('no_key');
      await testKey(key);
      setMsg({ kind: 'ok', text: 'المفتاح يعمل بنجاح.' });
    } catch (e) {
      setMsg({ kind: 'error', text: errText(e) });
    } finally {
      setBusy(false);
    }
  };

  const onDelete = async () => {
    if (!confirmDelete) { setConfirmDelete(true); return; }
    await deleteKey(slot);
    setConfirmDelete(false);
    setValue('');
    await refreshMask();
    setMsg({ kind: 'ok', text: 'تم حذف المفتاح من هذا الجهاز.' });
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={`key-${slot}`} className="font-bold text-slate-900">{label}</label>
        {mask && (
          <span dir="ltr" className="rounded-lg bg-slate-100 px-2 py-1 font-mono text-xs text-slate-600">
            {mask}
          </span>
        )}
      </div>

      <div className="relative">
        <input
          id={`key-${slot}`}
          dir="ltr"
          type={show ? 'text' : 'password'}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={mask ? 'أدخل مفتاحاً جديداً للاستبدال' : 'الصق المفتاح هنا'}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 pe-12 font-mono text-sm outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-200"
        />
        <button
          type="button"
          onClick={() => setShow(!show)}
          aria-label={show ? 'إخفاء المفتاح' : 'إظهار المفتاح'}
          className="absolute end-3 top-1/2 -translate-y-1/2 text-slate-500"
        >
          {show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
        </button>
      </div>

      <button
        type="button"
        onClick={onSave}
        disabled={busy || !value.trim()}
        className="w-full rounded-2xl bg-blue-700 px-4 py-3 font-bold text-white disabled:opacity-50"
      >
        حفظ المفتاح
      </button>
      <button
        type="button"
        onClick={onTest}
        disabled={busy || (!value.trim() && !mask)}
        className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-blue-700 px-4 py-3 font-bold text-blue-800 disabled:opacity-50"
      >
        <CheckCircle2 className="h-5 w-5" />
        اختبار المفتاح
      </button>
      {mask && (
        <button
          type="button"
          onClick={onDelete}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-red-300 px-4 py-3 font-bold text-red-600"
        >
          <Trash2 className="h-5 w-5" />
          {confirmDelete ? 'اضغط مرة أخرى لتأكيد الحذف' : 'حذف المفتاح'}
        </button>
      )}

      {msg && (
        <p role="status" className={`rounded-xl px-3 py-2 text-sm ${msg.kind === 'ok' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-700'}`}>
          {msg.text}
        </p>
      )}
    </div>
  );
}

export default function AiConnectionSettings() {
  const [models, setModels] = useState<ModelInfo[]>(getCachedModels());
  const [model, setModelState] = useState(getModel());
  const [loadingModels, setLoadingModels] = useState(false);
  const [modelMsg, setModelMsg] = useState<Msg>(null);
  const usage = getUsage();

  const onRefresh = async () => {
    setLoadingModels(true);
    setModelMsg(null);
    try {
      const list = await refreshModels();
      setModels(list);
      setModelMsg({ kind: 'ok', text: `تم تحديث القائمة (${list.length} نموذجاً).` });
    } catch (e) {
      setModelMsg({ kind: 'error', text: errText(e) });
    } finally {
      setLoadingModels(false);
    }
  };

  const options = models.some((m) => m.id === model) ? models : [{ id: model, label: model }, ...models];

  return (
    <section dir="rtl" className="space-y-5 rounded-3xl bg-white p-4 shadow-sm">
      <h2 className="text-lg font-extrabold text-slate-900">اتصال الذكاء الاصطناعي</h2>

      <Collapsible title="كيف تحصل على مفتاح مجاني من Google AI Studio؟" icon={<KeyRound className="h-5 w-5 text-blue-700" />}>
        <ol className="list-decimal space-y-1 ps-5">
          <li>افتح الموقع aistudio.google.com/apikey وسجّل الدخول بحساب Google.</li>
          <li>اضغط «Create API key» ثم اختر مشروعاً أو أنشئ مشروعاً جديداً.</li>
          <li>انسخ المفتاح والصقه في الخانة أدناه، ثم اضغط «حفظ المفتاح».</li>
          <li>اضغط «اختبار المفتاح» للتأكد من أنه يعمل.</li>
        </ol>
        <p className="mt-2 text-slate-500">يُحفظ المفتاح مشفّراً على هذا الجهاز فقط، ولا يُرسل إلا إلى Google.</p>
      </Collapsible>

      <KeyField slot="primary" label="مفتاح Gemini الأساسي" />

      <Collapsible title="إضافة مفتاح احتياطي اختياري (لنفس حسابك عند الازدحام المؤقت)">
        <KeyField slot="backup" label="المفتاح الاحتياطي" />
      </Collapsible>

      <div className="space-y-3 border-t border-slate-200 pt-4">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="model" className="font-bold text-slate-900">نموذج الذكاء الاصطناعي</label>
          <button
            type="button"
            onClick={onRefresh}
            disabled={loadingModels}
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-blue-800 disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${loadingModels ? 'animate-spin' : ''}`} />
            تحديث النماذج
          </button>
        </div>
        <select
          id="model"
          dir="ltr"
          value={model}
          onChange={(e) => { setModelState(e.target.value); setModel(e.target.value); }}
          className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm"
        >
          {options.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
        </select>
        {modelMsg && (
          <p role="status" className={`rounded-xl px-3 py-2 text-sm ${modelMsg.kind === 'ok' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-700'}`}>
            {modelMsg.text}
          </p>
        )}
      </div>

      <div className="border-t border-slate-200 pt-4">
        <p className="font-bold text-slate-900">عدّاد الاستخدام الشهري (على هذا الجهاز)</p>
        <p className="mt-1 text-slate-700">الطلبات هذا الشهر: {usage.count}</p>
        {usage.count >= SOFT_LIMIT && (
          <p className="mt-2 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-800">
            اقتربت من الحدّ المعتاد للاستخدام المجاني. إن ظهرت رسالة «انتهت الحصة»، جرّب لاحقاً أو أضف مفتاحاً احتياطياً.
          </p>
        )}
      </div>
    </section>
  );
}

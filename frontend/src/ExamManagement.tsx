import { useEffect, useState } from 'react';
import { request } from './api';

type Exam = {
  _id: string;
  title: string;
  slug: string;
  description: string;
  batchId: string;
  startAt: string;
  endAt: string;
  durationMinutes: number;
  marksPerCorrectUnits: number;
  negativeMarkUnits: number;
  questionCount: number;
  totalMarksUnits: number;
  status: string;
};

type Batch = {
  _id: string;
  name: string;
};

type Question = {
  _id?: string;
  text: string;
  imageUrl: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  order: number;
};

const base = '/admin/exams';

const input =
  'w-full border border-neutral-300 rounded-lg p-3 text-sm bg-white outline-none focus:ring-2 focus:ring-brand';

const btn =
  'rounded-lg bg-ink text-white font-bold px-4 py-2 disabled:opacity-50';

const green =
  'rounded-lg bg-[#B9F56D] text-black font-bold px-4 py-2 disabled:opacity-50';

const secondary =
  'rounded-lg border border-neutral-300 bg-white px-4 py-2 text-sm font-semibold disabled:opacity-50';

const panel =
  'bg-white border rounded-xl p-5 space-y-4';

const letters = ['A', 'B', 'C', 'D'];

function emptyExam() {
  return {
    title: '',
    slug: '',
    description: '',
    batchId: '',
    startAt: '',
    endAt: '',
    durationMinutes: 40,
    marksPerCorrect: 1,
    negativeMark: 0.25
  };
}

function emptyQuestion(order = 1): Question {
  return {
    text: '',
    imageUrl: '',
    options: ['', '', '', ''],
    correctAnswer: 'A',
    explanation: '',
    order
  };
}

function toDhakaInput(value: string) {
  return new Date(
    new Date(value).getTime() + 21600000
  ).toISOString().slice(0, 16);
}

function dhakaDate(value: string) {
  return new Date(value).toLocaleString('en-GB', {
    timeZone: 'Asia/Dhaka'
  });
}

export default function ExamManagement({
  token,
  onUnauthorized
}: {
  token: string;
  onUnauthorized: () => void;
}) {

  const [exams, setExams] = useState<Exam[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [selected, setSelected] = useState<Exam | null>(null);

  const [form, setForm] = useState(emptyExam);
  const [editingId, setEditingId] = useState('');
  const [showForm, setShowForm] = useState(false);

  const [question, setQuestion] = useState<Question>(
    emptyQuestion()
  );

  const [showQuestion, setShowQuestion] = useState(false);
  const [showBulk, setShowBulk] = useState(false);
  const [bulk, setBulk] = useState('');

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  function handleError(e: unknown) {
    const err = e as Error & { status?: number };
    setError(err.message || 'Request failed');

    if (err.status === 401) {
      onUnauthorized();
    }
  }

  async function run(fn: () => Promise<void>) {
    setBusy(true);
    setError('');
    setMessage('');

    try {
      await fn();
    } catch (e) {
      handleError(e);
    } finally {
      setBusy(false);
    }
  }

  async function loadExams() {
    const data = await request<Exam[]>(base, token);
    setExams(data);
  }

  async function openExam(id: string) {
    const data = await request<{
      exam: Exam;
      questions: Question[];
    }>(`${base}/${id}/questions`, token);

    setSelected(data.exam);
    setQuestions(data.questions);
  }

  useEffect(() => {
    let active = true;

    setBusy(true);

    Promise.all([
      request<Exam[]>(base, token),
      request<Batch[]>('/admin/batches', token)
    ])
      .then(([examList, batchList]) => {
        if (!active) return;
        setExams(examList);
        setBatches(batchList);
      })
      .catch(e => {
        if (active) handleError(e);
      })
      .finally(() => {
        if (active) setBusy(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  function createExam() {
    setEditingId('');
    setForm({
      ...emptyExam(),
      batchId: batches[0]?._id || ''
    });
    setShowForm(true);
    setSelected(null);
  }

  function editExam(exam: Exam) {
    setEditingId(exam._id);

    setForm({
      title: exam.title,
      slug: exam.slug,
      description: exam.description || '',
      batchId: exam.batchId,
      startAt: toDhakaInput(exam.startAt),
      endAt: toDhakaInput(exam.endAt),
      durationMinutes: exam.durationMinutes,
      marksPerCorrect: exam.marksPerCorrectUnits / 100,
      negativeMark: exam.negativeMarkUnits / 100
    });

    setShowForm(true);
    setSelected(null);
  }

  async function saveExam() {
    await run(async () => {
      const body = {
        ...form,
        startAt: new Date(
          form.startAt + ':00+06:00'
        ).toISOString(),
        endAt: new Date(
          form.endAt + ':00+06:00'
        ).toISOString()
      };

      if (editingId) {
        await request(
          `${base}/${editingId}`,
          token,
          'PUT',
          body
        );
      } else {
        await request(base, token, 'POST', body);
      }

      setShowForm(false);
      setMessage(
        editingId ? 'Exam updated' : 'Exam created'
      );

      await loadExams();
    });
  }

  function nextOrder() {
    return Math.max(0, ...questions.map(q => q.order)) + 1;
  }

  function addQuestion() {
    setQuestion(emptyQuestion(nextOrder()));
    setShowQuestion(true);
    setShowBulk(false);
  }

  async function saveQuestion() {
    if (!selected) return;

    await run(async () => {
      const body = {
        text: question.text,
        imageUrl: question.imageUrl,
        options: question.options,
        correctAnswer: question.correctAnswer,
        explanation: question.explanation,
        order: question.order
      };

      const path = `${base}/${selected._id}/questions`;

      if (question._id) {
        await request(
          `${path}/${question._id}`,
          token,
          'PUT',
          body
        );
      } else {
        await request(path, token, 'POST', body);
      }

      setShowQuestion(false);
      setMessage('Question saved');

      await openExam(selected._id);
      await loadExams();
    });
  }

  async function removeQuestion(id: string) {
    if (!selected || !confirm('Delete this question?')) return;

    await run(async () => {
      await request(
        `${base}/${selected._id}/questions/${id}`,
        token,
        'DELETE'
      );

      setShowQuestion(false);
      setMessage('Question deleted');

      await openExam(selected._id);
      await loadExams();
    });
  }

  async function uploadBulk() {
    if (!selected) return;

    await run(async () => {
      const parsed = JSON.parse(bulk);
      const items = Array.isArray(parsed)
        ? parsed
        : parsed.questions;

      if (!Array.isArray(items) ||
          items.length < 1 ||
          items.length > 20) {
        throw Error('Upload 1 to 20 questions at a time');
      }

      const order = nextOrder();

      const payload = items.map(
        (q: Partial<Question>, i: number) => ({
          text: q.text,
          options: q.options,
          correctAnswer: q.correctAnswer,
          explanation: q.explanation ?? '',
          imageUrl: q.imageUrl ?? '',
          order: q.order ?? order + i
        })
      );

      await request(
        `${base}/${selected._id}/questions/bulk`,
        token,
        'POST',
        { questions: payload }
      );

      setBulk('');
      setShowBulk(false);
      setMessage(`${items.length} questions uploaded`);

      await openExam(selected._id);
      await loadExams();
    });
  }

  async function publishExam() {
    if (!selected) return;

    if (!confirm(
      'Publish this exam? Questions and exam settings will be locked.'
    )) return;

    await run(async () => {
      await request(
        `${base}/${selected._id}/publish`,
        token,
        'POST',
        {}
      );

      setMessage('Exam published successfully');

      setShowQuestion(false);
      setShowBulk(false);

      await openExam(selected._id);
      await loadExams();
    });
  }

  function batchName(id: string) {
    return batches.find(b => b._id === id)?.name || id;
  }

  const draft = selected?.status === 'draft';

  return (
    <section className="space-y-5 min-w-0">

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold">
            Exam Management
          </h1>
          <p className="text-sm text-neutral-500 mt-1">
            Create, manage and publish online exams
          </p>
        </div>

        <button
          className={green}
          disabled={busy}
          onClick={createExam}
        >
          + Create Exam
        </button>
      </div>

      {error && (
        <p role="alert" className="bg-red-50 text-red-700 rounded-lg p-3">
          {error}
        </p>
      )}

      {message && (
        <p role="status" className="bg-[#F1FBE8] rounded-lg p-3">
          {message}
        </p>
      )}

      {busy && (
        <p className="text-sm text-neutral-500">
          Processing...
        </p>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          ['Total exams', exams.length],
          ['Draft exams', exams.filter(e => e.status === 'draft').length],
          ['Published', exams.filter(e => e.status === 'published').length],
          ['Total questions', exams.reduce((n, e) => n + e.questionCount, 0)]
        ].map(([label, value]) => (
          <div key={label} className="bg-white border rounded-xl p-4">
            <p className="text-sm text-neutral-500">{label}</p>
            <p className="text-3xl font-bold">{value}</p>
          </div>
        ))}
      </div>

      {showForm && (
        <form
          className={panel}
          onSubmit={e => {
            e.preventDefault();
            void saveExam();
          }}
        >
          <h2 className="text-xl font-bold">
            {editingId ? 'Edit Exam' : 'Create New Exam'}
          </h2>

          <div className="grid md:grid-cols-2 gap-4">

            <label className="block text-sm font-medium">
              Exam title
              <input
                className={input}
                required
                value={form.title}
                onChange={e => setForm({
                  ...form,
                  title: e.target.value,
                  slug: editingId
                    ? form.slug
                    : e.target.value.toLowerCase()
                        .replace(/[^a-z0-9]+/g, '-')
                        .replace(/^-|-$/g, '')
                })}
              />
            </label>

            <label className="block text-sm font-medium">
              Exam slug
              <input
                className={input}
                required
                pattern="[a-z0-9]+(-[a-z0-9]+)*"
                value={form.slug}
                onChange={e => setForm({
                  ...form,
                  slug: e.target.value
                })}
              />
            </label>

            <label className="block text-sm font-medium md:col-span-2">
              Batch
              <select
                className={input}
                required
                disabled={!!editingId}
                value={form.batchId}
                onChange={e => setForm({
                  ...form,
                  batchId: e.target.value
                })}
              >
                <option value="">Select batch</option>
                {batches.map(b => (
                  <option key={b._id} value={b._id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-sm font-medium">
              Starts at (Bangladesh time)
              <input
                className={input}
                required
                type="datetime-local"
                value={form.startAt}
                onChange={e => setForm({
                  ...form,
                  startAt: e.target.value
                })}
              />
            </label>

            <label className="block text-sm font-medium">
              Ends at (Bangladesh time)
              <input
                className={input}
                required
                type="datetime-local"
                value={form.endAt}
                onChange={e => setForm({
                  ...form,
                  endAt: e.target.value
                })}
              />
            </label>

            <label className="block text-sm font-medium">
              Duration (minutes)
              <input
                className={input}
                type="number"
                min="1"
                max="360"
                required
                value={form.durationMinutes}
                onChange={e => setForm({
                  ...form,
                  durationMinutes: Number(e.target.value)
                })}
              />
            </label>

            <label className="block text-sm font-medium">
              Marks per correct answer
              <input
                className={input}
                type="number"
                min="0.01"
                max="100"
                step="0.01"
                required
                value={form.marksPerCorrect}
                onChange={e => setForm({
                  ...form,
                  marksPerCorrect: Number(e.target.value)
                })}
              />
            </label>

            <label className="block text-sm font-medium">
              Negative marking
              <input
                className={input}
                type="number"
                min="0"
                max={form.marksPerCorrect}
                step="0.01"
                required
                value={form.negativeMark}
                onChange={e => setForm({
                  ...form,
                  negativeMark: Number(e.target.value)
                })}
              />
            </label>

            <label className="block text-sm font-medium md:col-span-2">
              Description
              <textarea
                className={input}
                rows={3}
                value={form.description}
                onChange={e => setForm({
                  ...form,
                  description: e.target.value
                })}
              />
            </label>
          </div>

          <div className="flex gap-2">
            <button className={green} disabled={busy}>
              Save Exam
            </button>
            <button
              className={secondary}
              type="button"
              disabled={busy}
              onClick={() => setShowForm(false)}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {selected && (
        <div className={panel}>

          <div className="flex flex-wrap justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold">
                {selected.title}
              </h2>

              <p className="text-sm text-neutral-500">
                {selected.questionCount} questions |
                {selected.totalMarksUnits / 100} marks |
                {selected.durationMinutes} minutes
              </p>
            </div>

            <button
              className={secondary}
              disabled={busy}
              onClick={() => {
                setSelected(null);
                setShowQuestion(false);
                setShowBulk(false);
              }}
            >
              Close
            </button>
          </div>

          {draft ? (
            <div className="flex flex-wrap gap-2">
              <button className={green} disabled={busy} onClick={addQuestion}>
                + Add Question
              </button>

              <button
                className={secondary}
                disabled={busy}
                onClick={() => {
                  setShowBulk(!showBulk);
                  setShowQuestion(false);
                }}
              >
                Bulk Upload
              </button>

              <button
                className={btn}
                disabled={busy || !questions.length}
                onClick={() => void publishExam()}
              >
                Publish Exam
              </button>
            </div>
          ) : (
            <div className="bg-[#F1FBE8] rounded-lg p-3 text-sm">
              This exam is {selected.status}. Editing is locked.
            </div>
          )}

          {draft && showQuestion && (
            <form
              className="border rounded-xl p-4 bg-neutral-50 space-y-3"
              onSubmit={e => {
                e.preventDefault();
                void saveQuestion();
              }}
            >

              <h3 className="font-bold">
                {question._id ? 'Edit Question' : 'New Question'}
              </h3>

              <label className="block text-sm font-medium">
                Question order
                <input
                  className={input}
                  type="number"
                  min="1"
                  max="10000"
                  required
                  value={question.order}
                  onChange={e => setQuestion({
                    ...question,
                    order: Number(e.target.value)
                  })}
                />
              </label>

              <label className="block text-sm font-medium">
                Question text
                <textarea
                  className={input}
                  rows={3}
                  required
                  value={question.text}
                  onChange={e => setQuestion({
                    ...question,
                    text: e.target.value
                  })}
                />
              </label>

              <label className="block text-sm font-medium">
                Image URL (optional)
                <input
                  className={input}
                  type="url"
                  value={question.imageUrl}
                  onChange={e => setQuestion({
                    ...question,
                    imageUrl: e.target.value
                  })}
                />
              </label>

              {letters.map((letter, i) => (
                <label key={letter} className="block text-sm font-medium">
                  Option {letter}
                  <input
                    className={input}
                    required
                    value={question.options[i]}
                    onChange={e => setQuestion({
                      ...question,
                      options: question.options.map(
                        (v, j) => j === i ? e.target.value : v
                      )
                    })}
                  />
                </label>
              ))}

              <label className="block text-sm font-medium">
                Correct answer
                <select
                  className={input}
                  value={question.correctAnswer}
                  onChange={e => setQuestion({
                    ...question,
                    correctAnswer: e.target.value
                  })}
                >
                  {letters.map(letter => (
                    <option key={letter}>{letter}</option>
                  ))}
                </select>
              </label>

              <label className="block text-sm font-medium">
                Answer explanation
                <textarea
                  className={input}
                  rows={4}
                  value={question.explanation}
                  onChange={e => setQuestion({
                    ...question,
                    explanation: e.target.value
                  })}
                />
              </label>

              <div className="flex gap-2">
                <button className={green} disabled={busy}>
                  Save Question
                </button>

                <button
                  className={secondary}
                  type="button"
                  disabled={busy}
                  onClick={() => setShowQuestion(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {draft && showBulk && (
            <div className="border rounded-xl p-4 space-y-3">
              <h3 className="font-bold">
                Bulk Question Upload
              </h3>

              <p className="text-sm text-neutral-500">
                Paste a JSON array containing 1-20 questions.
                Question order is assigned automatically if omitted.
              </p>

              <button
                className={secondary}
                disabled={busy}
                onClick={() => setBulk(JSON.stringify([
                  {
                    text: 'Example question',
                    options: [
                      'Option A',
                      'Option B',
                      'Option C',
                      'Option D'
                    ],
                    correctAnswer: 'A',
                    explanation: 'Example explanation'
                  }
                ], null, 2))}
              >
                Load Example JSON
              </button>

              <textarea
                className={input + ' font-mono'}
                rows={12}
                placeholder="Paste questions JSON here"
                value={bulk}
                onChange={e => setBulk(e.target.value)}
              />

              <button
                className={green}
                disabled={busy || !bulk.trim()}
                onClick={() => void uploadBulk()}
              >
                Upload Questions
              </button>
            </div>
          )}

          <h3 className="font-bold">
            Questions ({questions.length})
          </h3>

          {!questions.length && (
            <p className="text-neutral-500 text-sm">
              No questions added yet.
            </p>
          )}

          {[...questions].sort((a, b) => a.order - b.order).map(q => (
            <article
              key={q._id || q.order}
              className="border rounded-xl p-4 space-y-3"
            >

              <h4 className="font-bold whitespace-pre-wrap">
                {q.order}. {q.text}
              </h4>

              {q.imageUrl && (
                <img
                  src={q.imageUrl}
                  className="max-h-64 max-w-full object-contain rounded"
                  alt="Question illustration"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                />
              )}

              <div className="grid md:grid-cols-2 gap-2">
                {q.options.map((value, i) => (
                  <div
                    key={i}
                    className={
                      'border rounded-lg p-3 text-sm ' +
                      (q.correctAnswer === letters[i]
                        ? 'bg-[#F1FBE8] border-green-500 font-medium'
                        : 'bg-white')
                    }
                  >
                    {letters[i]}. {value}
                  </div>
                ))}
              </div>

              <p className="text-sm font-semibold text-green-800">
                Correct answer: {q.correctAnswer}
              </p>

              {q.explanation && (
                <p className="bg-neutral-50 rounded-lg p-3 text-sm whitespace-pre-wrap">
                  Explanation: {q.explanation}
                </p>
              )}

              {draft && (
                <div className="flex gap-2">
                  <button
                    className={secondary}
                    disabled={busy}
                    onClick={() => {
                      setQuestion({ ...q, options: [...q.options] });
                      setShowQuestion(true);
                      setShowBulk(false);
                    }}
                  >
                    Edit
                  </button>

                  <button
                    className="border border-red-200 text-red-700 rounded-lg px-4 py-2 text-sm"
                    disabled={busy || !q._id}
                    onClick={() => void removeQuestion(q._id!)}
                  >
                    Delete
                  </button>
                </div>
              )}
            </article>
          ))}

        </div>
      )}

      <div className={panel}>

        <h2 className="text-xl font-bold">
          All Exams
        </h2>

        {!exams.length && !busy && (
          <p className="text-neutral-500">
            No exams found.
          </p>
        )}

        {exams.map(exam => (
          <article
            key={exam._id}
            className="border rounded-xl p-4 space-y-3"
          >

            <div className="flex flex-wrap justify-between gap-2">
              <h3 className="font-bold text-lg">
                {exam.title}
              </h3>

              <span className="bg-[#F1FBE8] rounded-full px-3 py-1 text-xs font-bold uppercase">
                {exam.status}
              </span>
            </div>

            <p className="text-sm">
              {batchName(exam.batchId)}
            </p>

            <div className="grid sm:grid-cols-2 gap-2 text-sm text-neutral-600">
              <p>Questions: {exam.questionCount}</p>
              <p>Total marks: {exam.totalMarksUnits / 100}</p>
              <p>Duration: {exam.durationMinutes} minutes</p>
              <p>Negative marks: {exam.negativeMarkUnits / 100}</p>
              <p>Starts: {dhakaDate(exam.startAt)}</p>
              <p>Ends: {dhakaDate(exam.endAt)}</p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                className={green}
                disabled={busy}
                onClick={() => {
                  setShowForm(false);
                  setShowQuestion(false);
                  setShowBulk(false);
                  void run(() => openExam(exam._id));
                }}
              >
                {exam.status === 'draft'
                  ? 'Manage Questions'
                  : 'View Questions'}
              </button>

              {exam.status === 'draft' && (
                <button
                  className={secondary}
                  disabled={busy}
                  onClick={() => editExam(exam)}
                >
                  Edit Exam
                </button>
              )}
            </div>

          </article>
        ))}
      </div>

    </section>
  );
}
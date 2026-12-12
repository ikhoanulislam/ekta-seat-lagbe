import { useEffect, useState } from 'react';
import { request } from './api';

type Student = {
  _id: string;
  name: string;
  phone: string;
  telegram: string;
  batchId: string;
  status: string;
};

type Batch = {
  _id: string;
  name: string;
};

type Credential = {
  _id: string;
  studentId: string;
  loginId: string;
  active: boolean;
};

type Issued = {
  credential: Credential;
  pin: string;
};

type CredentialPage = {
  credentials: Credential[];
  pagination: {
    totalPages: number;
  };
};

const base = '/admin/student-credentials';

export default function StudentCredentials({
  token,
  onUnauthorized
}: {
  token: string;
  onUnauthorized: () => void;
}) {

  const [students, setStudents] = useState<Student[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [issued, setIssued] = useState<Issued | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [copied, setCopied] = useState(false);

  function handleError(e: unknown) {
    const err = e as Error & { status?: number };
    setError(err.message || 'Request failed');

    if (err.status === 401) {
      onUnauthorized();
    }
  }

  useEffect(() => {

    let active = true;

    setBusy(true);
    setError('');

    async function load() {

      const [studentList, batchList, first] =
        await Promise.all([
          request<Student[]>('/admin/students', token),
          request<Batch[]>('/admin/batches', token),
          request<CredentialPage>(base + '?limit=100', token)
        ]);

      const records = [...first.credentials];

      for (
        let page = 2;
        page <= first.pagination.totalPages;
        page++
      ) {
        const data = await request<CredentialPage>(
          `${base}?limit=100&page=${page}`,
          token
        );

        records.push(...data.credentials);
      }

      if (!active) return;

      setStudents(studentList);
      setBatches(batchList);
      setCredentials(records);

    }

    load()
      .catch(e => {
        if (active) handleError(e);
      })
      .finally(() => {
        if (active) setBusy(false);
      });

    return () => { active = false; };

  }, [token]);

  async function generate(student: Student) {

    if (busy || issued) return;

    if (!confirm(
      `Generate permanent Login ID and PIN for ${student.name}?`
    )) return;

    setBusy(true);
    setError('');
    setCopied(false);

    try {

      const result = await request<Issued>(
        base,
        token,
        'POST',
        { studentId: student._id }
      );

      setIssued(result);

      setCredentials(old => [
        ...old.filter(c => c.studentId !== student._id),
        result.credential
      ]);

    } catch (e) {

      handleError(e);

    } finally {

      setBusy(false);

    }

  }

  async function copyCredential() {

    if (!issued) return;

    try {

      await navigator.clipboard.writeText(
        `Login ID: ${issued.credential.loginId}\nPIN: ${issued.pin}`
      );

      setCopied(true);

    } catch {

      setError('Clipboard unavailable. Copy the ID and PIN manually.');

    }

  }

  const enrolled = students.filter(
    s => s.status === 'enrolled'
  );

  const filtered = students.filter(s =>
    `${s.name} ${s.phone} ${s.telegram || ''}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const green =
    'rounded-lg bg-[#B9F56D] text-black px-4 py-3 font-bold text-sm disabled:opacity-50';

  return (
    <section className="space-y-5">

      <h1 className="text-3xl font-extrabold">
        Student Credentials
      </h1>

      <p className="text-neutral-500 text-sm">
        One student, one Login ID and PIN for all eligible exams.
      </p>

      {error && (
        <p role="alert" className="bg-red-50 text-red-700 rounded-lg p-3">
          {error}
        </p>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
        {[
          ['Enrolled students', enrolled.length],
          ['Credentials issued', credentials.length],
          ['Eligible but not issued',
            enrolled.filter(s =>
              !credentials.some(c => c.studentId === s._id)
            ).length
          ]
        ].map(([label, value]) => (
          <div key={label} className="bg-white border rounded-xl p-4">
            <p className="text-sm text-neutral-500">{label}</p>
            <p className="text-3xl font-bold">{value}</p>
          </div>
        ))}
      </div>

      {issued && (
        <div className="bg-[#F1FBE8] border border-green-400 rounded-xl p-5 space-y-3">

          <h2 className="text-xl font-bold">
            Credential generated successfully
          </h2>

          <p className="text-sm">
            Save securely. The PIN cannot be viewed again after closing.
          </p>

          <div className="bg-white border rounded-lg p-4">
            <p className="text-sm">Student Login ID</p>
            <p className="text-xl font-bold break-all">
              {issued.credential.loginId}
            </p>
          </div>

          <div className="bg-white border rounded-lg p-4">
            <p className="text-sm">Student PIN</p>
            <p className="text-3xl font-bold tracking-widest">
              {issued.pin}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">

            <button className={green} onClick={() => void copyCredential()}>
              {copied ? 'Copied!' : 'Copy ID & PIN'}
            </button>

            <button
              className="border rounded-lg px-4 py-3 bg-white"
              onClick={() => {
                if (confirm('Have you saved the credentials securely?')) {
                  setIssued(null);
                  setCopied(false);
                }
              }}
            >
              Done
            </button>

          </div>

        </div>
      )}

      <input
        className="w-full border rounded-lg bg-white p-3"
        placeholder="Search student by name, phone or Telegram"
        value={search}
        onChange={e => setSearch(e.target.value)}
      />

      {busy && <p className="text-sm">Processing...</p>}

      {!students.length && !busy && (
        <div className="bg-white border rounded-xl p-6">
          <h2 className="font-bold">No students found</h2>
          <p className="text-sm text-neutral-500 mt-2">
            Add an enrolled student from Student Management first.
          </p>
        </div>
      )}

      {filtered.map(student => {

        const credential = credentials.find(
          c => c.studentId === student._id
        );

        return (
          <article
            key={student._id}
            className="bg-white border rounded-xl p-5 space-y-3"
          >

            <div className="flex justify-between flex-wrap gap-2">
              <h2 className="font-bold text-lg">
                {student.name}
              </h2>
              <span className="bg-[#F1FBE8] px-3 py-1 rounded-full text-xs uppercase">
                {student.status}
              </span>
            </div>

            <p className="text-sm">{student.phone}</p>

            <p className="text-sm text-neutral-500">
              {batches.find(b => b._id === student.batchId)?.name || student.batchId}
            </p>

            {credential ? (

              <div className="bg-[#F1FBE8] rounded-lg p-3">
                <p className="text-xs">Student Login ID</p>
                <p className="font-bold">{credential.loginId}</p>
                <p className="text-sm mt-1">
                  PIN: Hidden after issuance
                </p>
                <p className="text-sm">
                  Status: {credential.active ? 'Active' : 'Revoked'}
                </p>
              </div>

            ) : (

              <button
                className={green}
                disabled={
                  busy ||
                  !!issued ||
                  student.status !== 'enrolled'
                }
                onClick={() => void generate(student)}
              >
                {student.status === 'enrolled'
                  ? 'Generate Student ID & PIN'
                  : 'Student must be enrolled'}
              </button>

            )}

          </article>
        );

      })}

    </section>
  );
}
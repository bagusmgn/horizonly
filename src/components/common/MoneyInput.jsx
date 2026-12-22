// Input angka dengan pemisah ribuan otomatis (1.000.000).
// Nilai yang dikirim ke onChange hanya berisi digit, sehingga aman dikonversi ke Number.
export default function MoneyInput({ name, value, onChange, placeholder, required }) {
  const digits = String(value ?? '').replace(/\D/g, '');
  const display = digits ? Number(digits).toLocaleString('id-ID') : '';

  return (
    <input
      type="text"
      inputMode="numeric"
      name={name}
      placeholder={placeholder}
      required={required}
      value={display}
      onChange={(e) => onChange(e.target.value.replace(/\D/g, ''))}
    />
  );
}

function SearchBox({ className, value, onChange, placeholder }) {
  return (
    <div className={className}>
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={e => onChange(e.target.value)}
      />
      {value && (
        <button type="button" onClick={() => onChange("")} aria-label="Xóa tìm kiếm">
          ✕
        </button>
      )}
    </div>
  );
}

export default SearchBox;
export default function Pagination({ currentPage, totalPages, onPageChange }){
  return (
    <div className="pagination" style={{ display: 'flex', alignItems: 'center', gap: '12px', justifyContent: 'center' }}>
      <button 
        className="btn ghost" 
        disabled={currentPage <= 1} 
        onClick={() => onPageChange(currentPage - 1)}
        style={{ 
          padding: '8px 16px',
          border: '1px solid #e2e8f0',
          borderRadius: '6px',
          backgroundColor: currentPage <= 1 ? '#f8f9fa' : 'white',
          cursor: currentPage <= 1 ? 'not-allowed' : 'pointer'
        }}
      >
        Trước
      </button>
      <span style={{ padding: '8px 16px', fontWeight: '500' }}>
        Trang {currentPage} / {totalPages}
      </span>
      <button 
        className="btn ghost" 
        disabled={currentPage >= totalPages} 
        onClick={() => onPageChange(currentPage + 1)}
        style={{ 
          padding: '8px 16px',
          border: '1px solid #e2e8f0',
          borderRadius: '6px',
          backgroundColor: currentPage >= totalPages ? '#f8f9fa' : 'white',
          cursor: currentPage >= totalPages ? 'not-allowed' : 'pointer'
        }}
      >
        Sau
      </button>
    </div>
  );
}

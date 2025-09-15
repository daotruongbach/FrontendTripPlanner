import { useState, useEffect } from 'react';
import { createPost } from '../api/posts';
import { getPostCategories } from '../api/places';
import { useNavigate } from 'react-router-dom';
import Toast from '../components/Toast';

export default function PostCreate(){
  const nav = useNavigate();
  const [content, setContent] = useState('');
  const [files, setFiles] = useState([]);
  const [category, setCategory] = useState('');
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const categoriesData = getPostCategories();
        setCategories(categoriesData);
      } catch (error) {
        console.error('Error loading categories:', error);
        // Fallback categories nếu có lỗi
        setCategories([
          { value: 'CUL', label: 'Văn hoá - Lịch sử' },
          { value: 'ART', label: 'Nghệ thuật - Kiến trúc' },
          { value: 'NAT', label: 'Thiên nhiên - Sinh thái' },
          { value: 'SHOP', label: 'Mua sắm - Chợ' },
          { value: 'ENT', label: 'Giải trí - Công viên chủ đề' },
          { value: 'REL', label: 'Tín ngưỡng - Tôn giáo' },
          { value: 'EDU', label: 'Giáo dục - Bảo tàng chuyên ngành' },
          { value: 'FOOD', label: 'Ăn uống - Nhà hàng' },
          { value: 'DRINK', label: 'Cà phê - Đồ uống' },
          { value: 'HOTEL', label: 'Lưu trú - Khách sạn' }
        ]);
      }
    };
    
    loadCategories();
  }, []);

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    
    // Kiểm tra số lượng file
    if (selectedFiles.length > 3) {
      Toast.error('Chỉ được chọn tối đa 3 ảnh');
      return;
    }

    // Kiểm tra loại file (chỉ ảnh)
    const validFiles = [];
    for (const file of selectedFiles) {
      if (!file.type.startsWith('image/')) {
        Toast.error(`File ${file.name} không hợp lệ. Chỉ chấp nhận ảnh.`);
        continue;
      }
      
      // Kiểm tra kích thước (5MB)
      if (file.size > 5 * 1024 * 1024) {
        Toast.error(`File ${file.name} quá lớn. Tối đa 5MB.`);
        continue;
      }
      
      validFiles.push(file);
    }
    
    setFiles(validFiles);
  };

  const removeFile = (index) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const getFileIcon = (file) => {
    return '🖼️'; // Chỉ ảnh
  };

  const submit = async () => {
    if (!content.trim()) {
      Toast.error('Vui lòng nhập nội dung bài viết');
      return;
    }

    try {
      const formData = new FormData();
      formData.append('content', content);
      
      if (category) {
        formData.append('category', category);
      }
      
      if (files.length > 0) {
        formData.append('image', files[0]);
      }

      await createPost(formData);
      Toast.success('Đăng bài thành công!');
      nav('/feed');
    } catch (error) {
      Toast.error('Có lỗi khi đăng bài: ' + (error.message || 'Unknown error'));
    }
  };

  return (
    <div className="container" style={{ 
      maxWidth: '600px', 
      margin: '0 auto', 
      padding: '20px'
    }}>
      <div style={{
        textAlign: 'center',
        marginBottom: '24px'
      }}>
        <h1 style={{
          fontSize: '28px',
          fontWeight: '700',
          color: '#1f2937',
          margin: '0 0 8px 0'
        }}>
          ✍️ Tạo bài viết mới
        </h1>
        <p style={{
          color: '#6b7280',
          fontSize: '16px',
          margin: 0
        }}>
          Chia sẻ những khoảnh khắc đặc biệt của bạn
        </p>
      </div>

      <div className="card" style={{
        borderRadius: '16px',
        boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
        border: '1px solid #e5e7eb',
        padding: '24px'
      }}>
        <div style={{ marginBottom: '20px' }}>
          <label style={{
            display: 'block',
            fontSize: '16px',
            fontWeight: '600',
            color: '#374151',
            marginBottom: '8px'
          }}>
            📝 Nội dung bài viết
          </label>
          <textarea 
            className="input" 
            rows={6} 
            value={content} 
            onChange={(e)=>setContent(e.target.value)} 
            placeholder="Hãy chia sẻ cảm nghĩ, trải nghiệm của bạn..."
            style={{
              fontSize: '16px',
              lineHeight: '1.6',
              borderRadius: '12px',
              border: '2px solid #e5e7eb',
              padding: '16px',
              transition: 'border-color 0.2s',
              resize: 'vertical',
              minHeight: '120px'
            }}
            onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
            onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
          />
        </div>
        
        <div style={{ marginBottom: '20px' }}>
          <label style={{
            display: 'block',
            fontSize: '16px',
            fontWeight: '600',
            color: '#374151',
            marginBottom: '8px'
          }}>
            🏷️ Thể loại bài viết
          </label>
          <select 
            value={category} 
            onChange={(e) => setCategory(e.target.value)}
            style={{
              width: '100%',
              fontSize: '16px',
              borderRadius: '12px',
              border: '2px solid #e5e7eb',
              padding: '12px 16px',
              transition: 'border-color 0.2s',
              backgroundColor: 'white',
              cursor: 'pointer'
            }}
            onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
            onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
          >
            <option value="">📋 Chọn thể loại...</option>
            {categories.map((cat, index) => (
              <option key={index} value={cat.value || cat}>
                {cat.label || cat}
              </option>
            ))}
          </select>
        </div>
        
        <div style={{ marginBottom: '20px' }}>
          <label style={{
            display: 'block',
            fontSize: '16px',
            fontWeight: '600',
            color: '#374151',
            marginBottom: '8px'
          }}>
            🖼️ Thêm hình ảnh
          </label>
          <div style={{
            border: '2px dashed #d1d5db',
            borderRadius: '12px',
            padding: '20px',
            textAlign: 'center',
            backgroundColor: '#f9fafb',
            transition: 'all 0.2s',
            cursor: 'pointer',
            position: 'relative'
          }}
          onDragOver={(e) => {
            e.preventDefault();
            e.currentTarget.style.borderColor = '#3b82f6';
            e.currentTarget.style.backgroundColor = '#eff6ff';
          }}
          onDragLeave={(e) => {
            e.currentTarget.style.borderColor = '#d1d5db';
            e.currentTarget.style.backgroundColor = '#f9fafb';
          }}
          onDrop={(e) => {
            e.preventDefault();
            e.currentTarget.style.borderColor = '#d1d5db';
            e.currentTarget.style.backgroundColor = '#f9fafb';
            const droppedFiles = Array.from(e.dataTransfer.files);
            handleFileChange({ target: { files: droppedFiles } });
          }}
          >
            <input 
              type="file" 
              multiple 
              accept="image/*" 
              onChange={handleFileChange}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                opacity: 0,
                cursor: 'pointer'
              }}
            />
            <div style={{
              fontSize: '48px',
              marginBottom: '8px'
            }}>
              📷
            </div>
            <p style={{
              fontSize: '16px',
              color: '#6b7280',
              margin: '0 0 4px 0'
            }}>
              Kéo thả ảnh vào đây hoặc click để chọn
            </p>
            <p style={{
              fontSize: '14px',
              color: '#9ca3af',
              margin: 0
            }}>
              Tối đa 3 ảnh, mỗi ảnh dưới 5MB
            </p>
          </div>
        </div>
        
        {files.length > 0 && (
          <div style={{ marginBottom: '20px' }}>
            <div style={{ 
              fontSize: '16px', 
              fontWeight: '600', 
              color: '#374151', 
              marginBottom: '12px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <span>🖼️ Ảnh đã chọn ({files.length}/3)</span>
              {files.length === 1 && (
                <span style={{
                  fontSize: '12px',
                  color: '#059669',
                  backgroundColor: '#d1fae5',
                  padding: '2px 8px',
                  borderRadius: '12px',
                  fontWeight: '500'
                }}>
                  Ảnh này sẽ được đăng
                </span>
              )}
            </div>
            <div style={{ 
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '12px'
            }}>
              {files.map((file, index) => {
                const imageUrl = URL.createObjectURL(file);
                return (
                  <div key={index} style={{ 
                    position: 'relative',
                    borderRadius: '12px',
                    overflow: 'hidden',
                    backgroundColor: '#f3f4f6',
                    border: index === 0 ? '3px solid #059669' : '2px solid #e5e7eb'
                  }}>
                    <img 
                      src={imageUrl}
                      alt={`Preview ${index + 1}`}
                      style={{
                        width: '100%',
                        height: '150px',
                        objectFit: 'cover'
                      }}
                    />
                    <div style={{
                      position: 'absolute',
                      top: '8px',
                      right: '8px',
                      display: 'flex',
                      gap: '4px'
                    }}>
                      {index === 0 && (
                        <span style={{
                          backgroundColor: '#059669',
                          color: 'white',
                          padding: '4px 8px',
                          borderRadius: '12px',
                          fontSize: '10px',
                          fontWeight: '600'
                        }}>
                          CHÍNH
                        </span>
                      )}
                      <button 
                        onClick={() => removeFile(index)}
                        style={{ 
                          backgroundColor: 'rgba(239, 68, 68, 0.9)',
                          color: 'white',
                          border: 'none',
                          borderRadius: '50%',
                          width: '24px',
                          height: '24px',
                          cursor: 'pointer',
                          fontSize: '12px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        ✕
                      </button>
                    </div>
                    <div style={{
                      position: 'absolute',
                      bottom: 0,
                      left: 0,
                      right: 0,
                      backgroundColor: 'rgba(0, 0, 0, 0.7)',
                      color: 'white',
                      padding: '6px 8px',
                      fontSize: '12px'
                    }}>
                      {file.name} • {(file.size / 1024 / 1024).toFixed(1)}MB
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
        
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          gap: '12px',
          marginTop: '24px'
        }}>
          <button 
            className="btn ghost" 
            onClick={()=>nav(-1)}
            style={{
              padding: '12px 24px',
              borderRadius: '12px',
              fontSize: '16px',
              fontWeight: '600'
            }}
          >
            ← Hủy
          </button>
          <button 
            className="btn" 
            onClick={submit}
            disabled={!content.trim()}
            style={{
              padding: '12px 32px',
              borderRadius: '12px',
              fontSize: '16px',
              fontWeight: '600',
              backgroundColor: content.trim() ? '#3b82f6' : '#9ca3af',
              opacity: content.trim() ? 1 : 0.6,
              cursor: content.trim() ? 'pointer' : 'not-allowed'
            }}
          >
            🚀 Đăng bài
          </button>
        </div>
      </div>
    </div>
  );
}

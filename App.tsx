
import React, { useState, useRef } from 'react';
import { FilmStyle, ScriptStructure } from './types';
import { GENRES, ENDING_PRESETS } from './constants';
import { generateScript } from './services/gemini';

const App: React.FC = () => {
  const [apiKey, setApiKey] = useState<string>('');
  const [idea, setIdea] = useState<string>('Một phi thuyền bị một vật thể lạ xâm nhập, sinh vật có khả năng phân bào một cách vô cùng nhanh chóng và giết gần hết các phi hành gia, chỉ còn 1 mình phi hành gia cuối cùng, anh ấy phải làm thế nào để có thể trở về trái đất và phải ko để cho sinh vật đó về theo.');
  const [selectedStyle, setSelectedStyle] = useState<string>(FilmStyle.HORROR);
  const [customNotes, setCustomNotes] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [script, setScript] = useState<ScriptStructure | null>(null);
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [showInstructions, setShowInstructions] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const scriptRef = useRef<HTMLDivElement>(null);

  const handleGenerate = async () => {
    if (!apiKey) {
      setError('Vui lòng nhập API Key trong phần Cài đặt (biểu tượng bánh răng).');
      setShowSettings(true);
      return;
    }
    if (!idea) {
      setError('Vui lòng nhập ý tưởng phim của bạn.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const result = await generateScript(apiKey, idea, selectedStyle, customNotes);
      setScript(result);
    } catch (err: any) {
      setError(err.message || 'Có lỗi xảy ra khi tạo kịch bản. Vui lòng kiểm tra API Key.');
    } finally {
      setLoading(false);
    }
  };

  const applyPreset = (value: string) => {
    setCustomNotes(value);
  };

  const downloadTXT = () => {
    if (!script) return;
    const content = `
TÊN PHIM: ${script.title}
THỂ LOẠI: ${script.genre}

HỒI I: ${script.act1.title}
${script.act1.content}
Key points: ${script.act1.keyPoints.join(', ')}

HỒI II: ${script.act2.title}
${script.act2.content}
Key points: ${script.act2.keyPoints.join(', ')}

HỒI III: ${script.act3.title}
${script.act3.content}
Key points: ${script.act3.keyPoints.join(', ')}

NHÂN VẬT: ${script.characterNotes}
THÔNG ĐIỆP: ${script.theme}
    `;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${script.title.replace(/\s+/g, '_')}_kich_ban.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const downloadDOCX = () => {
    if (!script) return;
    const preHtml = "<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'><head><meta charset='utf-8'><title>Export HTML to Word</title></head><body>";
    const postHtml = "</body></html>";
    const content = `
      <h1 style="text-align:center">${script.title}</h1>
      <p><b>Thể loại:</b> ${script.genre}</p>
      <h2>Hồi I: ${script.act1.title}</h2>
      <p>${script.act1.content.replace(/\n/g, '<br>')}</p>
      <h2>Hồi II: ${script.act2.title}</h2>
      <p>${script.act2.content.replace(/\n/g, '<br>')}</p>
      <h2>Hồi III: ${script.act3.title}</h2>
      <p>${script.act3.content.replace(/\n/g, '<br>')}</p>
      <hr>
      <p><b>Nhân vật:</b> ${script.characterNotes}</p>
      <p><b>Thông điệp:</b> ${script.theme}</p>
    `;
    const html = preHtml + content + postHtml;
    const blob = new Blob(['\ufeff', html], {
      type: 'application/msword'
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${script.title.replace(/\s+/g, '_')}_kich_ban.doc`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const downloadPDF = () => {
    if (!scriptRef.current || !script) return;
    
    const element = scriptRef.current.cloneNode(true) as HTMLElement;
    element.style.color = '#000';
    element.style.background = '#fff';
    element.querySelectorAll('*').forEach((node: any) => {
      node.style.color = '#000';
      if (node.classList.contains('bg-orange-600')) {
        node.style.background = '#f97316';
        node.style.color = '#fff';
      }
      if (node.classList.contains('bg-zinc-900')) node.style.background = '#f4f4f5';
      if (node.classList.contains('bg-zinc-800')) node.style.background = '#e4e4e7';
      if (node.classList.contains('text-orange-500')) node.style.color = '#c2410c';
    });

    const opt = {
      margin: 10,
      filename: `${script.title.replace(/\s+/g, '_')}_kich_ban.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, letterRendering: true },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    (window as any).html2pdf().set(opt).from(element).save();
  };

  return (
    <div className="min-h-screen flex flex-col bg-zinc-950 text-zinc-300">
      {/* Header / Menu Bar */}
      <header className="sticky top-0 z-50 bg-zinc-900/80 backdrop-blur-md border-b border-zinc-800 px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-orange-600 rounded flex items-center justify-center text-black font-bold text-xl shadow-lg shadow-orange-600/20">
            <i className="fas fa-clapperboard"></i>
          </div>
          <h1 className="text-xl font-bold tracking-tighter text-white">
            SCRIPT <span className="text-orange-500 text-sm align-top">BRAINSTORM</span>
          </h1>
        </div>
        
        <div className="flex gap-2 items-center">
          <button 
            onClick={() => setShowInstructions(true)}
            className="flex items-center gap-2 px-3 py-2 hover:bg-zinc-800 rounded-lg transition-colors text-zinc-400 hover:text-white"
          >
            <i className="fas fa-question-circle text-lg"></i>
            <span className="hidden md:inline text-xs font-bold uppercase tracking-wider">Hướng dẫn</span>
          </button>
          <button 
            onClick={() => setShowSettings(!showSettings)}
            className="p-2 hover:bg-zinc-800 rounded-full transition-colors text-zinc-400 hover:text-orange-500"
            title="Cài đặt"
          >
            <i className="fas fa-cog text-xl"></i>
          </button>
        </div>
      </header>

      {/* Instructions Modal */}
      {showInstructions && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-2xl w-full max-w-2xl shadow-2xl animate-in fade-in zoom-in duration-300">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-black text-white flex items-center gap-3">
                <i className="fas fa-book text-orange-500"></i> HƯỚNG DẪN SỬ DỤNG
              </h2>
              <button onClick={() => setShowInstructions(false)} className="text-zinc-500 hover:text-white text-xl">
                <i className="fas fa-times"></i>
              </button>
            </div>
            
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                <div className="space-y-4">
                  <div className="flex gap-4">
                    <span className="flex-shrink-0 w-8 h-8 bg-orange-600 text-black font-black flex items-center justify-center rounded-lg">1</span>
                    <div>
                      <h4 className="font-bold text-white mb-1">Cài đặt API Key</h4>
                      <p className="text-zinc-500">Mở biểu tượng bánh răng góc phải để nhập mã Gemini API Key của bạn.</p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <span className="flex-shrink-0 w-8 h-8 bg-orange-600 text-black font-black flex items-center justify-center rounded-lg">2</span>
                    <div>
                      <h4 className="font-bold text-white mb-1">Nhập ý tưởng cốt truyện</h4>
                      <p className="text-zinc-500">Viết tóm tắt bộ phim bạn muốn thực hiện. Càng chi tiết, kết quả càng tốt.</p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <span className="flex-shrink-0 w-8 h-8 bg-orange-600 text-black font-black flex items-center justify-center rounded-lg">3</span>
                    <div>
                      <h4 className="font-bold text-white mb-1">Chọn phong cách phim</h4>
                      <p className="text-zinc-500">Lựa chọn từ danh sách thể loại như Kinh dị, Drama, Viễn tưởng, v.v.</p>
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="flex gap-4">
                    <span className="flex-shrink-0 w-8 h-8 bg-orange-600 text-black font-black flex items-center justify-center rounded-lg">4</span>
                    <div>
                      <h4 className="font-bold text-white mb-1">Tùy chỉnh kịch bản</h4>
                      <p className="text-zinc-500">Sử dụng các mẫu kết thúc có sẵn (Happy Ending, Twist...) hoặc tự nhập yêu cầu riêng.</p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <span className="flex-shrink-0 w-8 h-8 bg-orange-600 text-black font-black flex items-center justify-center rounded-lg">5</span>
                    <div>
                      <h4 className="font-bold text-white mb-1">Xuất bản & Lưu trữ</h4>
                      <p className="text-zinc-500">Sau khi AI tạo xong, bạn có thể tải về dưới định dạng .TXT, .DOCX hoặc bản .PDF trình bày đẹp.</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-xl">
                <h4 className="text-xs font-bold text-orange-500 uppercase tracking-widest mb-2">Mẹo nhỏ (Pro Tip)</h4>
                <p className="text-xs text-zinc-500 leading-relaxed italic">
                  "Hãy kết hợp thể loại và kết thúc trái ngược nhau để tạo ra những kịch bản độc bản. Ví dụ: Phim 'Hoạt hình' với kết thúc 'Noir' sẽ mang lại trải nghiệm vô cùng thú vị."
                </p>
              </div>

              <button 
                onClick={() => setShowInstructions(false)}
                className="w-full bg-zinc-800 hover:bg-orange-600 text-white font-bold py-3 rounded-xl transition-all uppercase tracking-widest text-xs"
              >
                Đã hiểu, hãy bắt đầu sáng tác!
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 z-[60] flex items-start justify-center pt-20 bg-black/60 backdrop-blur-sm">
          <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl w-full max-w-md shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-white">Cấu hình API</h2>
              <button onClick={() => setShowSettings(false)} className="text-zinc-500 hover:text-white">
                <i className="fas fa-times"></i>
              </button>
            </div>
            <p className="text-sm text-zinc-400 mb-4">
              Nhập Gemini API Key để kích hoạt trí tuệ nhân tạo.
            </p>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-500 uppercase tracking-wider mb-1">Mã API Key</label>
                <input 
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="Dán mã API của bạn vào đây..."
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-orange-500 transition-colors"
                />
              </div>
              <button 
                onClick={() => setShowSettings(false)}
                className="w-full bg-orange-600 hover:bg-orange-700 text-white font-semibold py-2 rounded-lg transition-all"
              >
                Lưu & Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="flex-1 max-w-7xl mx-auto w-full p-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Side: Inputs */}
        <section className="lg:col-span-5 space-y-6">
          <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6 cinematic-shadow">
            <h2 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
              <i className="fas fa-pen-nib text-orange-500"></i> Xây Dựng Ý Tưởng
            </h2>
            
            <div className="space-y-5">
              {/* Idea Input */}
              <div>
                <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-widest mb-2">Ý tưởng cốt truyện</label>
                <textarea 
                  value={idea}
                  onChange={(e) => setIdea(e.target.value)}
                  rows={6}
                  placeholder="Nhập ý tưởng phim của bạn..."
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-200 focus:outline-none focus:border-orange-600 transition-all resize-none"
                />
              </div>

              {/* Style Selection */}
              <div>
                <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-widest mb-2">Thể loại phim</label>
                <div className="relative">
                  <select 
                    value={selectedStyle}
                    onChange={(e) => setSelectedStyle(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-200 focus:outline-none focus:border-orange-600 transition-all appearance-none cursor-pointer"
                  >
                    {GENRES.map(g => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-500">
                    <i className="fas fa-chevron-down text-xs"></i>
                  </div>
                </div>
              </div>

              {/* Custom Ending / Notes */}
              <div>
                <div className="flex justify-between items-end mb-2">
                  <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-widest">Tùy chỉnh Kết thúc & Ghi chú</label>
                </div>
                <div className="flex flex-wrap gap-2 mb-3">
                  {ENDING_PRESETS.map(preset => (
                    <button 
                      key={preset.label}
                      onClick={() => applyPreset(preset.value)}
                      className="text-[10px] px-2 py-1 bg-zinc-800 hover:bg-orange-900/40 hover:text-orange-400 border border-zinc-700 rounded transition-all"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
                <textarea 
                  value={customNotes}
                  onChange={(e) => setCustomNotes(e.target.value)}
                  rows={3}
                  placeholder="Yêu cầu kết thúc hoặc phong cách riêng..."
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-200 focus:outline-none focus:border-orange-600 transition-all resize-none"
                />
              </div>

              {error && (
                <div className="p-3 bg-red-900/20 border border-red-900/50 text-red-400 text-sm rounded-lg flex items-center gap-2">
                  <i className="fas fa-exclamation-circle"></i> {error}
                </div>
              )}

              <button 
                onClick={handleGenerate}
                disabled={loading}
                className="w-full bg-orange-600 hover:bg-orange-500 disabled:bg-zinc-800 disabled:text-zinc-600 text-white font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-orange-900/20 group"
              >
                {loading ? (
                  <><i className="fas fa-spinner fa-spin"></i> ĐANG XỬ LÝ KỊCH BẢN...</>
                ) : (
                  <><i className="fas fa-bolt group-hover:animate-pulse"></i> TẠO KỊCH BẢN CHI TIẾT</>
                )}
              </button>
            </div>
          </div>
        </section>

        {/* Right Side: Output */}
        <section className="lg:col-span-7">
          {!script && !loading && (
            <div className="h-full min-h-[500px] border-2 border-dashed border-zinc-800 rounded-2xl flex flex-col items-center justify-center text-zinc-600 p-8 text-center bg-zinc-900/10">
              <i className="fas fa-film text-6xl mb-6 opacity-10"></i>
              <p className="text-xl font-bold text-zinc-500 mb-2">Sẵn sàng bấm máy?</p>
              <p className="text-sm max-w-sm text-zinc-600">Điền ý tưởng demo hoặc tự nhập ý tưởng của bạn để AI phác thảo cấu trúc phim.</p>
            </div>
          )}

          {loading && (
            <div className="h-full min-h-[500px] bg-zinc-900/30 border border-zinc-800 rounded-2xl flex flex-col items-center justify-center p-8">
              <div className="relative w-20 h-20 mb-8">
                <div className="absolute inset-0 border-4 border-orange-500/10 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center text-orange-500">
                   <i className="fas fa-video fa-beat"></i>
                </div>
              </div>
              <p className="text-orange-500 font-mono tracking-[0.2em] text-lg uppercase animate-pulse">Đạo diễn đang suy nghĩ...</p>
              <p className="text-zinc-500 text-sm mt-4 text-center max-w-xs">Đang xây dựng bối cảnh, phát triển nhân vật và thiết lập các cao trào điện ảnh...</p>
            </div>
          )}

          {script && !loading && (
            <div className="space-y-6 animate-in slide-in-from-bottom-6 duration-700">
              {/* Export Options */}
              <div className="flex flex-wrap gap-2 justify-end no-print">
                <button 
                  onClick={downloadTXT}
                  className="flex items-center gap-2 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-xs text-white rounded-lg transition-colors border border-zinc-700"
                >
                  <i className="fas fa-file-alt text-blue-400"></i> .TXT
                </button>
                <button 
                  onClick={downloadDOCX}
                  className="flex items-center gap-2 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-xs text-white rounded-lg transition-colors border border-zinc-700"
                >
                  <i className="fas fa-file-word text-indigo-400"></i> .DOCX
                </button>
                <button 
                  onClick={downloadPDF}
                  className="flex items-center gap-2 px-4 py-2 bg-orange-600 hover:bg-orange-500 text-xs text-white rounded-lg transition-colors border border-orange-500/30"
                >
                  <i className="fas fa-file-pdf"></i> Tải PDF Đẹp
                </button>
              </div>

              {/* Script Card */}
              <div ref={scriptRef} className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden cinematic-shadow">
                <div className="bg-orange-600 p-8">
                  <h2 className="text-3xl font-black text-black uppercase tracking-tight mb-3 leading-tight">{script.title}</h2>
                  <div className="flex gap-2">
                    <span className="bg-black text-orange-500 px-3 py-1 rounded-md text-[10px] font-black uppercase tracking-widest border border-orange-500/30">{script.genre}</span>
                    <span className="bg-white/20 text-white px-3 py-1 rounded-md text-[10px] font-bold uppercase tracking-widest backdrop-blur-sm">Phác thảo 3 Hồi</span>
                  </div>
                </div>

                <div className="p-8 space-y-12 font-mono text-sm leading-relaxed text-zinc-300">
                  {/* Act 1 */}
                  <div className="space-y-4">
                    <div className="flex justify-between items-center border-b border-zinc-800 pb-2">
                      <h3 className="text-orange-500 font-black text-base uppercase tracking-wider">Hồi I: {script.act1.title}</h3>
                      <span className="text-[10px] bg-zinc-800 px-2 py-0.5 rounded text-zinc-500 font-bold uppercase">Mở đầu</span>
                    </div>
                    <p className="whitespace-pre-line text-zinc-400 text-base font-sans leading-relaxed">{script.act1.content}</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {script.act1.keyPoints.map((point, idx) => (
                        <div key={idx} className="flex gap-3 items-start text-xs bg-zinc-800/40 p-3 rounded-lg border border-zinc-800">
                          <span className="text-orange-600 font-bold">#</span> {point}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Act 2 */}
                  <div className="space-y-4">
                    <div className="flex justify-between items-center border-b border-zinc-800 pb-2">
                      <h3 className="text-orange-500 font-black text-base uppercase tracking-wider">Hồi II: {script.act2.title}</h3>
                      <span className="text-[10px] bg-zinc-800 px-2 py-0.5 rounded text-zinc-500 font-bold uppercase">Thắt nút</span>
                    </div>
                    <p className="whitespace-pre-line text-zinc-400 text-base font-sans leading-relaxed">{script.act2.content}</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {script.act2.keyPoints.map((point, idx) => (
                        <div key={idx} className="flex gap-3 items-start text-xs bg-zinc-800/40 p-3 rounded-lg border border-zinc-800">
                          <span className="text-orange-600 font-bold">#</span> {point}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Act 3 */}
                  <div className="space-y-4">
                    <div className="flex justify-between items-center border-b border-zinc-800 pb-2">
                      <h3 className="text-orange-500 font-black text-base uppercase tracking-wider">Hồi III: {script.act3.title}</h3>
                      <span className="text-[10px] bg-zinc-800 px-2 py-0.5 rounded text-zinc-500 font-bold uppercase">Giải quyết</span>
                    </div>
                    <p className="whitespace-pre-line text-zinc-400 text-base font-sans leading-relaxed">{script.act3.content}</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {script.act3.keyPoints.map((point, idx) => (
                        <div key={idx} className="flex gap-3 items-start text-xs bg-zinc-800/40 p-3 rounded-lg border border-zinc-800">
                          <span className="text-orange-600 font-bold">#</span> {point}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Extras */}
                  <div className="pt-8 border-t border-zinc-800 grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-3">
                      <h4 className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em]">Hình mẫu nhân vật</h4>
                      <p className="text-xs text-zinc-400 italic font-sans">{script.characterNotes}</p>
                    </div>
                    <div className="space-y-3">
                      <h4 className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em]">Thông điệp cốt lõi</h4>
                      <p className="text-xs text-zinc-400 italic font-sans">{script.theme}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>
      </main>

      <footer className="py-8 border-t border-zinc-900 text-center text-zinc-600 text-[10px] tracking-[0.3em] uppercase">
        &copy; {new Date().getFullYear()} SCRIPT BRAINSTORM • HỖ TRỢ BỞI AI
      </footer>
    </div>
  );
};

export default App;

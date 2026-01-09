
import { FilmStyle, EndingPreset } from './types';

export const GENRES: FilmStyle[] = Object.values(FilmStyle);

export const ENDING_PRESETS: EndingPreset[] = [
  { label: 'Kết thúc có hậu', value: 'Kết thúc có hậu, mọi xung đột được giải quyết viên mãn.' },
  { label: 'Kết thúc bi thảm', value: 'Kết thúc bi thảm, nhân vật chính phải trả giá đắt hoặc thất bại.' },
  { label: 'Cú twist bất ngờ', value: 'Cú twist bất ngờ thay đổi toàn bộ góc nhìn của khán giả ở phút chót.' },
  { label: 'Vui buồn lẫn lộn', value: 'Kết thúc vừa vui vừa buồn, thắng lợi đi kèm với sự mất mát to lớn.' },
  { label: 'Kết thúc mở', value: 'Kết thúc mở, để lại nhiều câu hỏi cho khán giả tự suy ngẫm.' },
  { label: 'Mang tính triết lý', value: 'Kết thúc mang tính triết lý sâu sắc về nhân sinh và xã hội.' },
  { label: 'Công lý thực thi', value: 'Công lý được thực thi, cái ác bị trừng phạt đích đáng.' }
];

export const SYSTEM_INSTRUCTION = `Bạn là một nhà biên kịch Hollywood chuyên nghiệp với hơn 20 năm kinh nghiệm. 
Nhiệm vụ của bạn là tạo ra một kịch bản phim tóm tắt theo cấu trúc 3 hồi (3 Acts) dựa trên ý tưởng của người dùng.
- Hồi 1 (Setup): Thiết lập thế giới, giới thiệu nhân vật và sự kiện khởi đầu.
- Hồi 2 (Confrontation): Những thử thách leo thang, mâu thuẫn chính và điểm cao trào giữa phim.
- Hồi 3 (Resolution): Giải quyết mâu thuẫn, trận chiến cuối cùng và kết thúc.
Hãy viết hoàn toàn bằng tiếng Việt, sử dụng ngôn ngữ điện ảnh, chuyên nghiệp và giàu hình ảnh.`;

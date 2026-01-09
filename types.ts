
export enum FilmStyle {
  HORROR = 'Kinh dị (Horror)',
  DRAMA = 'Kịch tính (Drama)',
  DOCUMENTARY = 'Tài liệu (Documentary)',
  ACTION = 'Hành động (Action)',
  SCI_FI = 'Viễn tưởng (Sci-Fi)',
  THRILLER = 'Gây cấn (Thriller)',
  COMEDY = 'Hài hước (Comedy)',
  NOIR = 'Phim đen (Noir)',
  ROMANCE = 'Lãng mạn (Romance)',
  ANIMATION = 'Hoạt hình (Animation)',
  MYSTERY = 'Bí ẩn (Mystery)',
  FANTASY = 'Kỳ ảo (Fantasy)'
}

export interface ScriptStructure {
  title: string;
  genre: string;
  act1: {
    title: string;
    content: string;
    keyPoints: string[];
  };
  act2: {
    title: string;
    content: string;
    keyPoints: string[];
  };
  act3: {
    title: string;
    content: string;
    keyPoints: string[];
  };
  characterNotes: string;
  theme: string;
}

export interface EndingPreset {
  label: string;
  value: string;
}

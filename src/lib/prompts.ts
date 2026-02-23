export const SEO_PROMPTS = {
  KEYWORD_INTEL: (keyword: string) => `
Phân tích chuyên sâu cho từ khóa: "${keyword}" theo tiêu chuẩn SEO 2025.
Yêu cầu:
1. Phân tích Search Intent (Thông tin, Giao dịch, Điều hướng, hay Thương mại).
2. Sinh danh sách từ khóa phụ (Semantic, LSI).
3. Sinh Long-tail keywords.
4. Liệt kê các Entity liên quan (Người, Địa điểm, Tổ chức, Khái niệm).
5. Sinh Situation queries (Câu hỏi tình huống):
   - {keyword} là gì
   - {keyword} như thế nào
   - {keyword} có nên không
   - {keyword} kinh nghiệm
   - {keyword} so sánh
   - {keyword} chi phí bao nhiêu
6. Tạo bảng Keyword Map Table (Từ khóa | Volume dự kiến | Độ khó | Intent).

Trả về định dạng Markdown.
`,

  OUTLINE_BUILDER: (keyword: string) => `
Tạo Outline chi tiết cho bài viết về: "${keyword}".
Yêu cầu:
1. Title tối ưu (dưới 60 ký tự, thu hút click).
2. Meta description (dưới 155 ký tự, chứa từ khóa).
3. AI Snippet Block (40–60 từ, trả về câu trả lời trực tiếp cho truy vấn chính).
4. Quick Summary (Tóm tắt nhanh các ý chính).
5. Cấu trúc H2/H3 logic, chuẩn Semantic SEO.
6. FAQ candidates (Các câu hỏi thường gặp).
7. Internal link suggestions (5 anchor text phù hợp).

Trả về định dạng Markdown.
`,

  ARTICLE_WRITER: (keyword: string, outline: string, options: { secondaryContent?: string, goal?: string, tone?: string, topic?: string, length?: string }) => `
Viết bài viết chuyên sâu (${options.length || '2000-3000'} từ) dựa trên Outline sau:
${outline}

${options.secondaryContent ? `Nội dung phụ cần bổ sung: ${options.secondaryContent}` : ''}
Mục tiêu bài viết: ${options.goal || 'Tối ưu SEO'}
Giọng văn: ${options.tone || 'Chuyên nghiệp'}
Chủ đề: ${options.topic || 'Chia sẻ kiến thức'}

Cấu trúc bắt buộc:
1) Title (H1)
2) Meta Description
3) AI Snippet Block
4) Quick Summary
5) Mở bài theo mô hình AID (Answer - Insight - Direction)
6) Nội dung chuyên sâu:
   - Có ví dụ thực tế minh họa.
   - Có bảng so sánh hoặc checklist.
   - Phân tích lợi ích & rủi ro.
   - Giải đáp các hiểu lầm phổ biến.
   - So sánh với các giải pháp khác nếu phù hợp.
7) Human Expertise Layer (E-E-A-T):
   - Chia sẻ kinh nghiệm thực chiến.
   - Các lỗi thường gặp và cách tránh.
   - Insight thị trường mới nhất.
   - Góc nhìn từ chuyên gia trong ngành.
8) Checklist hành động cụ thể cho người đọc.
9) FAQ (5–7 câu hỏi và trả lời ngắn gọn).
10) Kết bài theo mô hình 3P (Point - Proof - Path/CTA).

Yêu cầu văn phong:
- Giọng văn: ${options.tone || 'Chuyên nghiệp'}.
- Câu ngắn, súc tích, rõ ràng.
- Không lặp ý, không dùng từ thừa.
- Không PR lộ liễu, tập trung trao đổi giá trị.
- Unique 100%, phong cách chuyên nghiệp nhưng gần gũi.
- Tối ưu cho cả người đọc và AI parse (SGE/AI Overview).

Ngôn ngữ: Tiếng Việt.
`,

  REPURPOSE: (article: string) => `
Dựa trên nội dung bài viết sau, hãy tạo nội dung cho mạng xã hội:
${article}

Yêu cầu:
A) Facebook Version:
- 1 Hook line cực mạnh gây tò mò.
- 5–9 bullet points tóm tắt giá trị nhất, có sử dụng ICON phù hợp.
- Lời kêu gọi hành động (CTA).
- Bộ Hashtag liên quan.

B) Zalo OA Version:
- Ngắn gọn, súc tích hơn Facebook.
- 3–7 bullet points chính có ICON.
- Lời kêu gọi hành động (CTA).

Trả về định dạng Markdown, phân rõ 2 phần Facebook và Zalo.
`
};

# Cây Hoa Quả
Nạp fruit.js dạng script thường. Ví dụ sau khi khởi tạo âm thanh

    const play = await loadFruitSounds(sfxCtx, sfxMaster)
    const tree = FruitTree.create(x,y)

- Với mỗi lần sát thương hợp lệ gọi FruitTree.hit(tree,time,play) đúng một lần. Cây có 3 vạch. Lần thứ ba tạo 3 object tree.fruit. Có thể truyền đối số thứ tư gồm ba cặp [dx,dy] để logic bản đồ chọn đất trống quanh gốc.
- Mỗi bước gọi FruitTree.update(tree,time,play). Dùng giây theo đồng hồ trận. Kiểm tra va chạm với f.x,f.y khi f.landed và !f.taken. Khi chạm gọi FruitTree.collect(f,q,maxHp(q),time,play). Hàm cộng máu và trả lượng hồi thực tế, không cộng thêm lần nữa. Mặc định bỏ qua người đầy máu hoặc đã chết. Đưa play vào bộ trộn chung, có thể bỏ qua để tắt tiếng.
- Mỗi khung gọi FruitTree.draw(g,tree,time). Đặt trước lớp nhân vật hoặc tách heal lên lớp VFX. Gốc còn lại dùng trang trí. Bên trận quyết định dọn gốc và thời điểm hồi cây.
- Nếu chỉ lấy hình dùng FruitTree.paint(ctx,kind,x,y,t,hp,dt). kind là tree, bar, apple, fruit, hit, break hoặc heal. dt là giây từ khi cây trúng đòn. Với heal truyền lượng hồi thực tế thay hp.
- PNG thay thế 384×384 neo (192,280), riêng apple neo (192,192). idle lặp 2,094 giây, hit và damaged 0,39 giây, break 0,76 giây, fruit lặp 6,283 giây, heal 0,65 giây minh họa +12. Khung break không chứa quả vì quỹ đạo do từng object đảm nhiệm. apple.png là icon 48×48.

from PIL import Image, ImageDraw


def draw_school_background(size=(1080, 1920), time_s=0.0):
    w, h = size
    image = Image.new("RGB", size, "#F7DCC5")
    d = ImageDraw.Draw(image)

    # Sky and distant school
    d.rectangle((0, 0, w, int(h * 0.48)), fill="#A9DDF3")
    d.ellipse((w-220, 100, w-80, 240), fill="#FFE9A8")
    d.rectangle((90, 360, w-90, 1050), fill="#EBC49E", outline="#604B55", width=10)
    d.rectangle((65, 315, w-65, 390), fill="#B96755", outline="#604B55", width=8)

    # Windows
    for row_y in (490, 730):
        for col_x in (160, 390, 620, 850):
            d.rounded_rectangle((col_x, row_y, col_x+125, row_y+150), radius=8,
                                fill="#BDE7F3", outline="#604B55", width=8)
            d.line((col_x+62, row_y, col_x+62, row_y+150), fill="#604B55", width=5)
            d.line((col_x, row_y+75, col_x+125, row_y+75), fill="#604B55", width=5)

    d.rounded_rectangle((390, 395, 690, 475), radius=12, fill="#FFF6E8", outline="#604B55", width=6)
    d.text((540, 415), "LYCEE", anchor="mm", fill="#30263D", stroke_width=0)

    # Ground and perspective paving
    ground_y = int(h * 0.67)
    d.rectangle((0, ground_y, w, h), fill="#C9BDB6")
    for y in range(ground_y+45, h, 115):
        d.line((0, y, w, y), fill="#B4A7A1", width=3)
    for x in range(-w, 2*w, 180):
        d.line((w//2, ground_y, x, h), fill="#B4A7A1", width=3)

    # Trees
    for tx in (70, w-70):
        d.rectangle((tx-15, ground_y-180, tx+15, ground_y+10), fill="#8A5A3B")
        d.ellipse((tx-100, ground_y-310, tx+100, ground_y-110), fill="#79B978", outline="#456D54", width=6)

    return image

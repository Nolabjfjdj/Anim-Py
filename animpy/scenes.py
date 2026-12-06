import math
from PIL import Image, ImageDraw, ImageFilter


def _gradient(size, top, bottom):
    w, h = size
    image = Image.new("RGB", size)
    pixels = image.load()
    a = tuple(int(top[i:i+2], 16) for i in (1,3,5))
    b = tuple(int(bottom[i:i+2], 16) for i in (1,3,5))
    for y in range(h):
        t = y / max(1, h-1)
        color = tuple(int(a[k]*(1-t)+b[k]*t) for k in range(3))
        for x in range(w):
            pixels[x,y] = color
    return image


def _glow(image, center, radius, color, opacity=100):
    layer = Image.new("RGBA", image.size, (0,0,0,0))
    d = ImageDraw.Draw(layer)
    x,y = center
    d.ellipse((x-radius,y-radius,x+radius,y+radius), fill=(*color,opacity))
    layer = layer.filter(ImageFilter.GaussianBlur(radius*.55))
    image.alpha_composite(layer)


def draw_elevator_background(size=(1080,1920), time_s=0.0):
    w,h = size
    image = _gradient(size, "#342B48", "#111629").convert("RGBA")
    d = ImageDraw.Draw(image)
    # Back wall and inset metallic panels create a deep elevator interior.
    d.polygon([(90,0),(w-90,0),(w-185,int(h*.72)),(185,int(h*.72))],
              fill="#9A806F", outline="#35234F", width=10)
    d.polygon([(135,0),(w-135,0),(w-220,int(h*.68)),(220,int(h*.68))],
              fill="#B58F77", outline="#49306C", width=8)
    d.rectangle((145,0,205,h), fill="#614C56")
    d.rectangle((w-205,0,w-145,h), fill="#614C56")
    for x in (260, w-260):
        d.line((x,0,x+(x-w/2)*.15,int(h*.72)), fill="#D6B89C", width=8)
    # Warm ceiling lights and their soft bloom.
    for x in (w*.32,w*.68):
        _glow(image,(int(x),int(h*.12)),170,(255,183,103),115)
        d.rounded_rectangle((x-100,70,x+100,115),radius=18,fill="#FFE1AD")
    d = ImageDraw.Draw(image)
    # Control panel and floor perspective.
    d.rounded_rectangle((w-205,360,w-125,900),radius=18,fill="#27243A",outline="#3D267A",width=7)
    for i in range(5):
        y=410+i*85
        d.ellipse((w-182,y,w-148,y+34),fill="#F3C66F" if i==0 else "#8D8AA2")
    floor_y=int(h*.69)
    d.polygon([(185,floor_y),(w-185,floor_y),(w,h),(0,h)],fill="#554B57")
    for i in range(1,7):
        y=floor_y+(h-floor_y)*i/7
        d.line((int(w*.18-(w*.18)*i/7),y,int(w*.82+(w*.18)*i/7),y),
               fill="#81717A",width=4)
    d.line((w//2,floor_y,w//2,h),fill="#786875",width=3)
    # Dark vignette around the edges.
    vignette=Image.new("RGBA",size,(0,0,0,0))
    vd=ImageDraw.Draw(vignette)
    vd.rectangle((0,0,w,h),outline=(10,8,24,95),width=110)
    vignette=vignette.filter(ImageFilter.GaussianBlur(75))
    image.alpha_composite(vignette)
    return image.convert("RGB")


def draw_hallway_background(size=(1080,1920), time_s=0.0):
    w,h=size
    image=_gradient(size,"#D8C8B8","#8F827C").convert("RGBA")
    d=ImageDraw.Draw(image)
    # Perspective corridor with converging wall and floor lines.
    horizon=int(h*.39)
    d.polygon([(0,0),(w,0),(int(w*.76),horizon),(int(w*.24),horizon)],
              fill="#D7C2AE")
    d.polygon([(0,0),(int(w*.24),horizon),(int(w*.24),int(h*.77)),(0,h)],
              fill="#B99D88")
    d.polygon([(w,0),(int(w*.76),horizon),(int(w*.76),int(h*.77)),(w,h)],
              fill="#9D877D")
    d.polygon([(int(w*.24),int(h*.77)),(int(w*.76),int(h*.77)),(w,h),(0,h)],
              fill="#B7A9A1")
    d.rectangle((int(w*.24),horizon,int(w*.76),int(h*.77)),fill="#E7D9C9")
    for i in range(5):
        x=int(w*.28+i*w*.11)
        d.rectangle((x, int(h*.13), x+int(w*.055), int(h*.37)),
                    fill="#8C695E",outline="#553D65",width=6)
        d.rectangle((x+8,int(h*.14),x+int(w*.055)-8,int(h*.36)),
                    fill="#D5B69C")
    for side in (0,1):
        x0=0 if side==0 else w
        x1=int(w*.24) if side==0 else int(w*.76)
        for j in range(5):
            y=int(h*.43+j*h*.11)
            d.line((x0,y,x1,y),fill="#8C766E",width=5)
    d.line((0,int(h*.77),w,int(h*.77)),fill="#74666B",width=8)
    for i in range(1,8):
        y=int(h*.77+(h*.23)*i/8)
        d.line((0,y,w,y),fill="#A0928D",width=3)
    return image.convert("RGB")


def draw_room_background(size=(1080,1920), time_s=0.0):
    w,h=size
    image=_gradient(size,"#342F49","#171A2D").convert("RGBA")
    _glow(image,(int(w*.5),int(h*.25)),430,(255,176,105),90)
    d=ImageDraw.Draw(image)
    d.rectangle((0,0,w,int(h*.72)),fill="#5B4654")
    d.rectangle((0,int(h*.72),w,h),fill="#302B3D")
    # Wall panels, framed picture and sofa.
    for x in (45,w-45):
        d.rectangle((x,100,x+12,int(h*.68)),fill="#C08B64")
    d.rounded_rectangle((w*.31,h*.16,w*.69,h*.39),radius=15,fill="#D9B18A",outline="#35214F",width=10)
    d.rectangle((w*.34,h*.19,w*.66,h*.36),fill="#667C8D")
    d.ellipse((w*.42,h*.21,w*.58,h*.35),fill="#E7BD8B")
    d.rounded_rectangle((w*.13,h*.56,w*.87,h*.83),radius=55,fill="#4D5C86",outline="#302052",width=12)
    d.rounded_rectangle((w*.1,h*.68,w*.9,h*.88),radius=35,fill="#687BA0",outline="#302052",width=10)
    d.line((w*.5,h*.7,w*.5,h*.85),fill="#43557B",width=7)
    return image.convert("RGB")


def draw_background(scene="elevator", size=(1080,1920), time_s=0.0):
    if scene == "hallway":
        return draw_hallway_background(size,time_s)
    if scene == "room":
        return draw_room_background(size,time_s)
    return draw_elevator_background(size,time_s)


def draw_school_background(size=(1080,1920), time_s=0.0):
    return draw_hallway_background(size,time_s)

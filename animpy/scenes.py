import math
from PIL import Image, ImageDraw, ImageFilter


def _vertical_gradient(size, top, bottom):
    w,h=size
    a=tuple(int(top[i:i+2],16) for i in (1,3,5))
    b=tuple(int(bottom[i:i+2],16) for i in (1,3,5))
    image=Image.new("RGB",size)
    px=image.load()
    for y in range(h):
        t=y/max(1,h-1)
        col=tuple(int(a[k]*(1-t)+b[k]*t) for k in range(3))
        for x in range(w):
            px[x,y]=col
    return image


def _soft_light(image, center, radius, color, opacity=100):
    layer=Image.new("RGBA",image.size,(0,0,0,0))
    x,y=center
    ImageDraw.Draw(layer).ellipse((x-radius,y-radius,x+radius,y+radius),fill=(*color,opacity))
    image.alpha_composite(layer.filter(ImageFilter.GaussianBlur(radius*.62)))


def _shadow(image, box, blur=30, opacity=110):
    layer=Image.new("RGBA",image.size,(0,0,0,0))
    ImageDraw.Draw(layer).ellipse(box,fill=(16,9,24,opacity))
    image.alpha_composite(layer.filter(ImageFilter.GaussianBlur(blur)))


def _wood_wall(draw,w,h):
    draw.rectangle((0,0,w,h),fill="#75462F")
    plank_w=max(75,w//7)
    for x in range(-plank_w,w+plank_w,plank_w):
        shade=(x//plank_w)%3
        colors=["#8C5738","#79482F","#9A6240"]
        draw.rectangle((x,0,x+plank_w-3,h),fill=colors[shade])
        draw.line((x+plank_w-3,0,x+plank_w-3,h),fill="#4C2C28",width=4)
        for k in range(7):
            yy=(k*173+(x//plank_w*47))%max(1,h)
            draw.arc((x+12,yy,x+plank_w-14,yy+90),190,345,fill="#A66C48",width=2)
        draw.line((x+plank_w*.28,0,x+plank_w*.28,h),fill="#B27A50",width=2)


def draw_elevator_background(size=(1080,1920), time_s=0.0):
    w,h=size
    image=_vertical_gradient(size,"#30263A","#111522").convert("RGBA")
    d=ImageDraw.Draw(image)
    d.rectangle((0,0,w,h),fill="#241D2D")
    d.polygon([(0,0),(w,0),(int(w*.91),int(h*.82)),(int(w*.09),int(h*.82))],fill="#3A2A35")
    _wood_wall(d,w,int(h*.78))
    d.polygon([(0,0),(int(w*.13),int(h*.08)),(int(w*.13),int(h*.78)),(0,h)],fill="#352B37")
    d.polygon([(w,0),(int(w*.87),int(h*.08)),(int(w*.87),int(h*.78)),(w,h)],fill="#2B2634")
    d.line((int(w*.13),int(h*.08),int(w*.13),int(h*.78)),fill="#C08B64",width=9)
    d.line((int(w*.87),int(h*.08),int(w*.87),int(h*.78)),fill="#C08B64",width=9)
    for y in (int(h*.16),int(h*.76)):
        d.line((int(w*.13),y,int(w*.87),y),fill="#4B2B36",width=9)
        d.line((int(w*.13),y-4,int(w*.87),y-4),fill="#B47C55",width=3)
    _soft_light(image,(int(w*.5),int(h*.08)),int(w*.55),(255,174,103),78)
    _soft_light(image,(int(w*.12),int(h*.52)),int(w*.26),(244,143,89),30)
    d=ImageDraw.Draw(image)
    d.rounded_rectangle((int(w*.34),30,int(w*.66),int(h*.035)),radius=18,fill="#FFE1B7")
    d.line((int(w*.36),int(h*.035),int(w*.64),int(h*.035)),fill="#FFF3D6",width=5)
    floor_y=int(h*.78)
    d.polygon([(int(w*.09),floor_y),(int(w*.91),floor_y),(w,h),(0,h)],fill="#3D3039")
    for i in range(1,10):
        y=int(floor_y+(h-floor_y)*i/10)
        d.line((int(w*.09-(w*.09)*i/10),y,int(w*.91+(w*.09)*i/10),y),fill="#765044",width=max(2,5-i//3))
    for x in (int(w*.28),int(w*.5),int(w*.72)):
        d.line((w//2,floor_y,x,h),fill="#5B4142",width=4)
    _soft_light(image,(int(w*.5),int(h*.82)),int(w*.42),(255,151,82),46)
    vignette=Image.new("RGBA",size,(0,0,0,0))
    ImageDraw.Draw(vignette).rectangle((0,0,w,h),outline=(12,8,22,125),width=130)
    image.alpha_composite(vignette.filter(ImageFilter.GaussianBlur(85)))
    grain=Image.new("RGBA",size,(0,0,0,0))
    gd=ImageDraw.Draw(grain)
    for i in range(1400):
        gd.point(((i*7919)%w,(i*3571)%h),fill=(255,225,195,12))
    image.alpha_composite(grain)
    return image.convert("RGB")


def draw_hallway_background(size=(1080,1920), time_s=0.0):
    w,h=size
    image=_vertical_gradient(size,"#D7C2AE","#665A5A").convert("RGBA")
    d=ImageDraw.Draw(image)
    horizon=int(h*.43)
    d.polygon([(0,0),(w,0),(int(w*.76),horizon),(int(w*.24),horizon)],fill="#D9C6B4")
    d.polygon([(0,0),(int(w*.24),horizon),(int(w*.24),int(h*.78)),(0,h)],fill="#987C70")
    d.polygon([(w,0),(int(w*.76),horizon),(int(w*.76),int(h*.78)),(w,h)],fill="#79675F")
    d.polygon([(int(w*.24),horizon),(int(w*.76),horizon),(w,h),(0,h)],fill="#B7A49A")
    for i in range(5):
        x=int(w*.28+i*w*.105)
        y=int(h*.12+i*h*.018)
        door_w=int(w*.075-i*w*.006)
        d.rectangle((x,y,x+door_w,int(h*.69)),fill="#765044",outline="#49354C",width=8)
        d.rectangle((x+10,y+10,x+door_w-10,int(h*.68)),fill="#B88E73")
        d.ellipse((x+door_w-27,int(h*.42),x+door_w-15,int(h*.42)+12),fill="#E8C68E")
    for i in range(4):
        x=int(w*(.32+i*.12))
        _soft_light(image,(x,int(h*.12)),int(w*.11),(255,226,183),65)
    d=ImageDraw.Draw(image)
    floor_y=int(h*.78)
    d.line((0,floor_y,w,floor_y),fill="#5D4C4D",width=12)
    for i in range(1,10):
        y=int(floor_y+(h-floor_y)*i/10)
        d.line((0,y,w,y),fill="#8E7B75",width=3)
    for x in range(-w,w*2,w//4):
        d.line((w//2,floor_y,x,h),fill="#95827C",width=3)
    _soft_light(image,(int(w*.5),int(h*.9)),int(w*.5),(255,191,139),45)
    return image.convert("RGB")


def draw_room_background(size=(1080,1920), time_s=0.0):
    w,h=size
    image=_vertical_gradient(size,"#B98B70","#342C3A").convert("RGBA")
    d=ImageDraw.Draw(image)
    d.rectangle((0,0,w,int(h*.72)),fill="#9C755F")
    for x in (35,int(w*.5),w-45):
        d.rectangle((x,90,x+12,int(h*.69)),fill="#D0A17A")
        d.line((x+18,90,x+18,int(h*.69)),fill="#65444A",width=4)
    _soft_light(image,(int(w*.18),int(h*.28)),int(w*.55),(255,198,133),95)
    d=ImageDraw.Draw(image)
    d.rectangle((int(w*.61),int(h*.13),int(w*.9),int(h*.42)),fill="#493B4A",outline="#4D2B50",width=12)
    d.rectangle((int(w*.63),int(h*.15),int(w*.88),int(h*.4)),fill="#B5C4C5")
    d.polygon([(int(w*.63),int(h*.4)),(int(w*.88),int(h*.15)),(int(w*.88),int(h*.4))],fill="#E6C7A0")
    _shadow(image,(int(w*.08),int(h*.58),int(w*.92),int(h*.91)),50,130)
    d=ImageDraw.Draw(image)
    d.rounded_rectangle((int(w*.1),int(h*.56),int(w*.9),int(h*.84)),radius=60,fill="#394B70",outline="#24213C",width=12)
    d.rounded_rectangle((int(w*.08),int(h*.69),int(w*.92),int(h*.9)),radius=45,fill="#52688D",outline="#282440",width=10)
    d.line((int(w*.5),int(h*.7),int(w*.5),int(h*.85)),fill="#34476B",width=8)
    d.line((int(w*.17),int(h*.73),int(w*.4),int(h*.73)),fill="#7D91AE",width=5)
    d.rectangle((0,int(h*.9),w,h),fill="#49373B")
    _soft_light(image,(int(w*.45),int(h*.88)),int(w*.4),(255,170,102),45)
    return image.convert("RGB")


def draw_background(scene="elevator", size=(1080,1920), time_s=0.0):
    if scene=="hallway":
        return draw_hallway_background(size,time_s)
    if scene=="room":
        return draw_room_background(size,time_s)
    return draw_elevator_background(size,time_s)


def draw_school_background(size=(1080,1920), time_s=0.0):
    return draw_hallway_background(size,time_s)

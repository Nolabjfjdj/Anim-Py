import math
from PIL import Image, ImageDraw, ImageFilter


DEFAULT_CHARACTER = {
    "name": "Personnage",
    "skin": "#F4C9B8",
    "hair": "#E87927",
    "shirt": "#2478D5",
    "pants": "#34466D",
    "shoes": "#F2EEE8",
    "outline": "#392078",
    "hair_style": "bald",
    "character_type": "boy",
}


def _scaled_box(cx, fy, box, scale):
    return tuple(int(v) for v in (cx + box[0]*scale, fy + box[1]*scale,
                                  cx + box[2]*scale, fy + box[3]*scale))


def _gradient_ellipse(image, box, top, bottom, outline, width):
    x0,y0,x1,y1 = [int(v) for v in box]
    layer = Image.new("RGBA", image.size, (0,0,0,0))
    d = ImageDraw.Draw(layer)
    d.ellipse((x0,y0,x1,y1), fill=top)
    grad = Image.new("RGBA", (max(1,x1-x0), max(1,y1-y0)), (0,0,0,0))
    px = grad.load()
    def rgb(value):
        value=value.lstrip("#")
        return tuple(int(value[i:i+2],16) for i in (0,2,4))
    a,b=rgb(top),rgb(bottom)
    for y in range(grad.height):
        t=y/max(1,grad.height-1)
        col=tuple(int(a[k]*(1-t)+b[k]*t) for k in range(3))+(255,)
        for x in range(grad.width):
            px[x,y]=col
    mask=Image.new("L",grad.size,0)
    ImageDraw.Draw(mask).ellipse((0,0,grad.width-1,grad.height-1),fill=255)
    image.alpha_composite(Image.composite(grad,Image.new("RGBA",grad.size),mask),(x0,y0))
    ImageDraw.Draw(image).ellipse((x0,y0,x1,y1),outline=outline,width=width)


def _line(draw, points, fill, width):
    draw.line(points, fill=fill, width=width, joint="curve")


def _limb(image, points, fill, shade, outline, width):
    d=ImageDraw.Draw(image)
    _line(d,points,outline,width+max(3,width//5))
    _line(d,[(x-width*.12,y-width*.12) for x,y in points],shade,width)
    _line(d,points,fill,width-max(2,width//5))
    for x,y in points[1:-1]:
        r=max(3,width//3)
        d.ellipse((x-r,y-r,x+r,y+r),fill=fill,outline=outline,width=max(2,width//8))


def draw_character(draw: ImageDraw.ImageDraw, x: float, feet_y: float, character: dict,
                   time_s: float, pose: str = "idle", emotion: str = "neutral",
                   talking: bool = False, scale: float = 1.0):
    c={**DEFAULT_CHARACTER,**character}
    image=draw._image
    s=scale
    outline=c["outline"]
    stroke=max(3,int(7*s))
    walk=math.sin(time_s*7.5)
    moving=pose in ("walk","run","approach")
    bounce=abs(math.cos(time_s*7.5))*4 if moving else math.sin(time_s*2.1)*1.5
    fy=feet_y-bounce*s
    cx=x
    def box(b): return _scaled_box(cx,fy,b,s)
    def pt(px,py): return (int(cx+px*s),int(fy+py*s))

    # Soft contact shadow under the character.
    shadow=Image.new("RGBA",image.size,(0,0,0,0))
    sd=ImageDraw.Draw(shadow)
    sd.ellipse((cx-66*s,fy-13*s,cx+66*s,fy+8*s),fill=(16,10,30,95))
    shadow=shadow.filter(ImageFilter.GaussianBlur(max(2,int(12*s))))
    image.alpha_composite(shadow)

    # Legs and shoes, drawn behind the torso.
    for side in (-1,1):
        swing=walk*13*side if moving else 0
        hip=pt(side*17,-100)
        knee=pt(side*18+swing*.35,-53)
        ankle=pt(side*18+swing,-13)
        _limb(image,[hip,knee,ankle],c["pants"],"#566487",outline,max(8,int(23*s)))
        d=ImageDraw.Draw(image)
        sx,sy=ankle
        shoe=box((side*18-19+swing,-25,side*18+20+swing,-3))
        d.rounded_rectangle(shoe,radius=int(10*s),fill=c["shoes"],outline=outline,width=max(2,int(4*s)))
        d.arc(box((side*18-14+swing,-23,side*18+13+swing,-7)),190,345,fill="#B7B4C0",width=max(2,int(3*s)))

    # Compact torso with shaded short sleeves and hoodie seam.
    d=ImageDraw.Draw(image)
    body=box((-51,-173,51,-82))
    d.rounded_rectangle(body,radius=int(25*s),fill=c["shirt"],outline=outline,width=stroke)
    d.polygon([pt(-43,-158),pt(-27,-169),pt(-18,-92),pt(-42,-91)],fill="#4C9BEA")
    d.polygon([pt(43,-158),pt(27,-169),pt(18,-92),pt(42,-91)],fill="#1556A9")
    d.line([pt(-3,-157),pt(-3,-93)],fill="#9BC9F4",width=max(2,int(3*s)))
    d.arc(box((-27,-165,27,-113)),10,170,fill="#A8D4F5",width=max(2,int(3*s)))

    # Arms: separate shoulder and forearm shapes with a highlight edge.
    arm_swing=walk*10 if moving else math.sin(time_s*1.7)*1.5
    for side in (-1,1):
        shoulder=pt(side*42,-158)
        if pose=="wave" and side==1:
            elbow=pt(60,-205+math.sin(time_s*5)*3)
            hand=pt(69,-245+math.sin(time_s*5)*4)
        elif pose=="hug":
            elbow=pt(side*49,-120)
            hand=pt(side*13,-116)
        else:
            elbow=pt(side*(57+arm_swing*.35),-119)
            hand=pt(side*(60+arm_swing*.6),-91)
        _limb(image,[shoulder,elbow,hand],c["skin"],"#E6A997",outline,max(7,int(17*s)))
        hx,hy=hand
        d=ImageDraw.Draw(image)
        r=9*s
        d.ellipse((hx-r,hy-r,hx+r,hy+r),fill=c["skin"],outline=outline,width=max(2,int(3*s)))

    # Neck and oversized, almost perfectly round head.
    d=ImageDraw.Draw(image)
    d.rounded_rectangle(box((-15,-192,15,-164)),radius=int(8*s),fill=c["skin"],outline=outline,width=max(2,int(3*s)))
    head=box((-76,-354,76,-198))
    _gradient_ellipse(image,head,"#FFE0D2",c["skin"],outline,stroke)
    d=ImageDraw.Draw(image)
    # Gentle cheek and lower-face shading.
    cheek_layer=Image.new("RGBA",image.size,(0,0,0,0))
    cd=ImageDraw.Draw(cheek_layer)
    cd.ellipse(box((-64,-250,64,-195)),fill=(177,91,93,24))
    cheek_layer=cheek_layer.filter(ImageFilter.GaussianBlur(max(2,int(13*s))))
    image.alpha_composite(cheek_layer)

    kind=c.get("character_type","boy")
    hair_style=c.get("hair_style","bald")
    d=ImageDraw.Draw(image)
    if kind=="girl" or hair_style in ("bob","long","fringe"):
        # Orange bob haircut: cap, side panels, curved locks and warm highlights.
        d.pieslice(box((-78,-366,78,-215)),180,360,fill=c["hair"],outline=outline,width=max(3,int(5*s)))
        d.polygon([pt(-74,-291),pt(-65,-337),pt(-35,-361),pt(5,-366),pt(49,-348),pt(74,-311),pt(61,-276),pt(47,-301),pt(21,-319),pt(-10,-306),pt(-38,-322)],fill=c["hair"],outline=outline)
        for side in (-1,1):
            lock=box((side*53-22,-310,side*73+3,-177))
            d.rounded_rectangle(lock,radius=int(17*s),fill=c["hair"],outline=outline,width=max(3,int(4*s)))
            d.line([pt(side*61,-300),pt(side*62,-213)],fill="#FFAA51",width=max(2,int(4*s)))
        for points in [
            [pt(-67,-307),pt(-39,-337),pt(-14,-344),pt(5,-337)],
            [pt(-40,-315),pt(-15,-347),pt(10,-354),pt(31,-340)],
            [pt(9,-340),pt(36,-346),pt(60,-326)]
        ]:
            _line(d,points,"#FFB15B",max(2,int(4*s)))
        _line(d,[pt(-66,-307),pt(-35,-329),pt(-12,-333)],"#6A2B70",max(2,int(3*s)))

    # Eyes and brows match the reference's large purple cartoon features.
    blink=(time_s%4.3)<.12
    for side in (-1,1):
        ex=cx+side*31*s
        ey=fy-275*s
        brow_y=fy-303*s
        if emotion=="angry":
            d.line((ex-15*s,brow_y-3*s,ex+12*s,brow_y+5*s),fill=outline,width=max(4,int(7*s)))
        elif emotion=="sad":
            d.line((ex-14*s,brow_y+3*s,ex+13*s,brow_y-5*s),fill=outline,width=max(4,int(7*s)))
        else:
            d.arc((ex-18*s,brow_y-7*s,ex+17*s,brow_y+10*s),190,350,fill=outline,width=max(3,int(6*s)))
        if blink:
            d.line((ex-9*s,ey,ex+9*s,ey),fill=outline,width=max(3,int(5*s)))
        else:
            eye=box((side*31-13,-294,side*31+13,-254))
            d.ellipse(eye,fill="#4B247F")
            d.ellipse(box((side*31-7,-286,side*31+2,-275)),fill="#F8D8CF")
            d.ellipse(box((side*31+4,-265,side*31+9,-260)),fill="#F8D8CF")
        if emotion in ("love","shy"):
            d.ellipse(box((side*54-7,-251,side*54+7,-238)),fill="#E88991")
            d.line((ex-12*s,fy-247*s,ex-18*s,fy-237*s),fill="#E88991",width=max(2,int(3*s)))

    if kind=="girl":
        # Lashes and half-lidded eyes for the girl's reference design.
        for side in (-1,1):
            ex=cx+side*31*s
            d.line((ex-13*s,fy-272*s,ex-20*s,fy-280*s),fill=outline,width=max(3,int(5*s)))
            d.line((ex+11*s,fy-272*s,ex+18*s,fy-280*s),fill=outline,width=max(3,int(5*s)))

    # Mouth shapes are deliberately simple and strongly readable.
    if emotion=="surprised":
        d.ellipse(box((-9,-238,9,-216)),fill="#54234E")
    elif talking:
        mouth_h=12+7*abs(math.sin(time_s*10))
        d.ellipse(box((-12,-238,12,-238+mouth_h)),fill="#54234E")
    elif emotion in ("happy","love","shy"):
        d.arc(box((-17,-246,17,-217)),5,175,fill=outline,width=max(3,int(5*s)))
    elif emotion=="sad":
        d.arc(box((-15,-222,15,-204)),190,350,fill=outline,width=max(3,int(5*s)))
    else:
        d.ellipse(box((-8,-231,8,-225)),fill=outline)

    # Small clothing highlights and fabric folds.
    d=ImageDraw.Draw(image)
    d.line([pt(-29,-149),pt(-19,-123)],fill="#A6D3F4",width=max(2,int(3*s)))
    d.line([pt(26,-145),pt(17,-119)],fill="#164E99",width=max(2,int(3*s)))

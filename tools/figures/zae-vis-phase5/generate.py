from pathlib import Path
from html import escape
W=560
OUT=Path(__file__).resolve().parents[3]/'source'/'diagrams'/'zae-vis-phase5'
OUT.mkdir(parents=True,exist_ok=True)
BLUE='#175782'; INK='#25384a'; GREY='#647589'; LINE='#c7d4de'; LIGHT='#e8f2f9'; PALE='#f1f5f8'; RED='#a94335'; RED_BG='#fff1ec'; GREEN='#216b53'; WHITE='#fff'
def svg_start(h,title):
    return [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{h}" viewBox="0 0 {W} {h}" role="img"><title>{escape(title)}</title><defs><marker id="b" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L8 4L0 8Z" fill="{BLUE}"/></marker><marker id="r" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L8 4L0 8Z" fill="{RED}"/></marker></defs><rect width="{W}" height="{h}" fill="#fff"/><g font-family="Noto Sans CJK KR, Malgun Gothic, sans-serif" fill="{INK}">']
def rect(x,y,w,h,fill=PALE,stroke=LINE,r=6):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}" stroke="{stroke}"/>'
def txt(x,y,s,sz=21,c=INK,b=False,anchor='start'):
    return f'<text x="{x}" y="{y}" font-size="{sz}" fill="{c}" font-weight="{700 if b else 400}" text-anchor="{anchor}">{escape(s)}</text>'
def line(d,c=LINE,arrow=None,dash=False,sw=1.7):
    return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{sw}"'+(f' marker-end="url(#{arrow})"' if arrow else '')+(' stroke-dasharray="5 5"' if dash else '')+'/>'
def circ(x,y,r,c):return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}"/>'
def save(a,name):
    (OUT/name).write_text('\n'.join(a+['</g></svg>'])+'\n')
# Record comparison: left is the human note, right is an illustrative current Task.
a=svg_start(360,'가상의 가격표 검토: 대화 메모와 현재 Task')
a += [txt(24,34,'이전 대화의 메모',24,GREY,True),txt(302,34,'현재 Task',24,BLUE,True),rect(24,50,238,232),rect(302,50,234,232,LIGHT,'#a5c1d5'),
      txt(40,84,'가격표 검토',23,INK,True),line('M40 97H246'),txt(40,129,'“두 건 확인했어.”',21),txt(40,163,'“나머지는 확인해줘.”',21),line('M40 181H246'),
      txt(40,212,'어느 파일?',21,RED,True),txt(40,247,'남은 기준은?',21,RED,True),
      txt(318,84,'가격표 검토',23,BLUE,True),line('M318 97H520'),txt(318,127,'자료: 가격표 v2',21),txt(318,159,'일반 2건 통과',21,GREEN,True),txt(318,191,'경계 3건 미검사',21,RED,True),txt(318,223,'다음: 경계 검사',21),txt(318,255,'기록: Revision 4',21,BLUE),
      txt(280,320,'이전 상태와 현재 기준을 구별한다',22,BLUE,True,'middle'),txt(280,345,'가상 예시',21,GREY,False,'middle')]
save(a,'memo-vs-task-r1.svg')
# Timeline: a shared task, not a new task. Left axis labels, right state changes.
a=svg_start(606,'동일 Task의 소유권 전환 및 이전 요청 거절')
a += [txt(24,34,'동일 Task',25,BLUE,True),txt(536,34,'선후 관계',21,GREY,False,'end'),line('M45 67V567',BLUE,sw=2),
      circ(45,102,6,BLUE),circ(45,205,6,BLUE),circ(45,321,6,BLUE),circ(45,540,6,BLUE),
      txt(67,83,'A가 맡은 상태',22,BLUE,True),rect(67,96,469,67,LIGHT,'#a5c1d5'),txt(83,123,'Revision 4  /  Fence 1',22,BLUE,True),txt(83,150,'Checkpoint: Revision 4',21),
      txt(67,194,'Offer: B에게 제안',22,INK,True),txt(83,227,'현재 담당자는 계속 A',21,GREY),line('M67 247H536'),
      txt(67,277,'Accept: B가 수락',22,BLUE,True),rect(67,290,469,91,LIGHT,'#a5c1d5'),txt(83,319,'Revision 5  /  Fence 2',22,BLUE,True),txt(83,348,'새 Lease, 후속 Checkpoint',21),txt(83,372,'한 트랜잭션으로 변경',21,GREY),
      rect(67,400,194,78,RED_BG,'#e1b7ad'),txt(82,430,'A의 늦은 요청',21,RED,True),txt(82,459,'Fence 1',21,RED),line('M265 439H313',RED,'r',True),rect(320,400,216,78,WHITE,'#e1b7ad'),txt(336,430,'현재 Fence 2',21,RED),txt(336,459,'쓰기 거절',22,RED,True),
      txt(67,516,'B가 기준 검수 후 완료',22,BLUE,True),rect(67,529,469,55,LIGHT,'#a5c1d5'),txt(83,563,'Revision 7  /  소유권 해제',22,BLUE,True)]
save(a,'ownership-timeline-r1.svg')
# Recovery decision: independent branches, no misleading merge before successful receipt.
a=svg_start(682,'응답 유실 시 Receipt-first 복구')
a += [rect(160,20,240,58,LIGHT,'#a5c1d5'),txt(280,56,'승인한 명령 전송',23,BLUE,True,'middle'),
      line('M280 78V105',BLUE,'b'),rect(160,112,240,55,PALE),txt(280,146,'응답이 유실된 경우',23,RED,True,'middle'),
      line('M280 167V194',BLUE,'b'),rect(112,201,336,56,LIGHT,'#a5c1d5'),txt(280,236,'원래 키로 Receipt 조회',22,BLUE,True,'middle'),
      line('M280 257V277H138V305',BLUE,'b'),line('M280 277H422V305',BLUE,'b'),
      rect(24,312,228,84,LIGHT,'#a5c1d5'),txt(138,342,'일치하는 Receipt',21,BLUE,True,'middle'),txt(138,374,'재실행하지 않음',21,GREEN,True,'middle'),
      rect(308,312,228,84,PALE),txt(422,342,'조회 불가',22,INK,True,'middle'),txt(422,374,'미커밋 단정 금지',21,RED,True,'middle'),
      line('M138 396V432',BLUE,'b'),rect(24,440,228,89,LIGHT,'#a5c1d5'),txt(138,470,'현재 상태 재조회',21,BLUE,True,'middle'),txt(138,501,'실패해도',21,GREY,False,'middle'),txt(138,522,'Receipt는 보존',21,BLUE,True,'middle'),
      line('M422 396V432',BLUE,'b'),rect(308,440,228,89,PALE),txt(422,469,'원문 + 새 승인',21,INK,True,'middle'),txt(422,500,'현재 권한 확인',21), # corrected anchor below
      line('M422 529V557',BLUE,'b'),rect(308,564,228,70,LIGHT,'#a5c1d5'),txt(422,592,'동일 키 / 본문',21,BLUE,True,'middle'),txt(422,620,'재시도 가능',21,BLUE,True,'middle'),
      rect(24,564,228,70,RED_BG,'#e1b7ad'),txt(138,592,'권한 / 키 충돌',21,RED,True,'middle'),txt(138,620,'중단',21,RED,True,'middle'),
      line('M308 485H278V599H260',RED,'r',True),
      txt(280,664,'응답이 없는 것 ≠ 실행되지 않은 것',21,BLUE,True,'middle')]
# Center right-hand label precisely.
a=[x.replace('x="422" y="500" font-size="21" fill="#25384a" font-weight="400" text-anchor="start"','x="422" y="500" font-size="21" fill="#25384a" font-weight="400" text-anchor="middle"') for x in a]
save(a,'receipt-recovery-r1.svg')
# Product proof: horizontal lanes by role, read down each stage; arrows only relay/result.
a=svg_start(584,'실제 제품 응답, 사용자 중계, 독립 검증')
a += [txt(22,30,'제품 응답',22,INK,True),txt(280,30,'사용자 중계 / 상태',22,BLUE,True,'middle'),txt(538,30,'독립 검증',22,INK,True,'end'),
      line('M172 44V507'),line('M386 44V507'),
      rect(12,60,146,108,PALE),txt(85,90,'Codex',24,INK,True,'middle'),txt(85,122,'일반 입력',21,INK,False,'middle'),txt(85,150,'2건',24,BLUE,True,'middle'),
      line('M158 114H186',BLUE,'b'),rect(192,60,182,108,LIGHT,'#a5c1d5'),txt(283,90,'사용자가',21,BLUE,True,'middle'),txt(283,117,'결과 등록',21,BLUE,True,'middle'),txt(283,150,'r4 / f1',24,BLUE,True,'middle'),
      line('M374 114H396',BLUE,'b'),rect(402,60,146,108,PALE),txt(475,90,'Git / test',22,INK,True,'middle'),txt(475,122,'일반 2건',21,INK,False,'middle'),txt(475,150,'재현',21,GREEN,True,'middle'),
      line('M283 168V196',BLUE,'b'),rect(192,203,182,88,LIGHT,'#a5c1d5'),txt(283,233,'인계 수락',21,BLUE,True,'middle'),txt(283,265,'r5 / f2',24,BLUE,True,'middle'),
      line('M192 249H166V314H85V329',BLUE,'b'),txt(79,306,'새 맥락',21,BLUE,True,'middle'),
      rect(12,337,146,111,PALE),txt(85,367,'Claude Code',21,INK,True,'middle'),txt(85,398,'경계 입력',21,INK,False,'middle'),txt(85,430,'+3건',24,BLUE,True,'middle'),
      line('M158 393H186',BLUE,'b'),rect(192,337,182,111,LIGHT,'#a5c1d5'),txt(283,367,'사용자가',21,BLUE,True,'middle'),txt(283,398,'결과 등록',21,BLUE,True,'middle'),txt(283,430,'r7 완료',24,BLUE,True,'middle'),
      line('M374 393H396',BLUE,'b'),rect(402,337,146,111,PALE),txt(475,367,'누적 5건',21,INK,True,'middle'),txt(475,398,'Git / test',21,INK,False,'middle'),txt(475,430,'해시 일치',21,GREEN,True,'middle'),
      txt(283,481,'7 Receipt 기록 대조',21,BLUE,True,'middle'),
      line('M22 511H538'),txt(280,543,'별도 ChatGPT 수동 중계: 기록 대조',21,GREY,False,'middle'),txt(280,570,'제품 직접 MCP / 무인 실행은 미입증',21,RED,True,'middle')]
save(a,'product-relay-r1.svg')

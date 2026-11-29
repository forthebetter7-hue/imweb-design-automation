# Automation (Imweb Open API & MCP Server)

이 디렉토리는 추후 **아임웹(Imweb) Open API 기반 데이터 연동 및 MCP(Model Context Protocol) 서버**를 확장하기 위한 예약 공간입니다.

## 예정 아키텍처

```text
automation/
├── .env.example        # API 키 등 환경변수 템플릿 (실제 키는 .env에 보관)
├── api/                # (예정) 아임웹 Open API 클라이언트 & 토큰 발급/갱신 모듈
├── mcp/                # (예정) 상품/주문/회원 조회 및 자동화용 MCP 서버
└── workflows/          # (예정) 정기 동기화, 리포트 생성, 알림 자동화 스크립트
```

## 보안 주의사항

- 실제 `IMWEB_API_KEY`, `IMWEB_API_SECRET` 등은 절대 Git에 커밋하지 말고 `.env` 파일로 관리하세요.
- 루트 `.gitignore`에 `.env` 파일이 기본 제외되어 있습니다.

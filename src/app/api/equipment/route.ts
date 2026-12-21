import { getSession } from "@/lib/auth";
import { getEquipment } from "@/lib/queries";

// 4회차 · 주소가 있는 창구 (Route Handler)
// 우리 화면은 DB를 바로 읽는다. 이 주소는 다른 앱이나 장비가 목록을 가져갈 때 쓴다.
export async function GET() {
  if (!(await getSession())) {
    return Response.json({ error: "로그인이 필요해요." }, { status: 401 });
  }
  return Response.json(await getEquipment());
}

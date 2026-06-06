import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

const USER_ID = 'default'

export async function GET() {
  const { data, error } = await supabase
    .from('knowledge')
    .select('*')
    .eq('user_id', USER_ID)
    .order('created_at', { ascending: true })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { type, title, content } = body

  const { data, error } = await supabase
    .from('knowledge')
    .insert({ user_id: USER_ID, type, title, content })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function PUT(req: NextRequest) {
  const body = await req.json()
  const { id, title, content } = body

  const { data, error } = await supabase
    .from('knowledge')
    .update({ title, content })
    .eq('id', id)
    .eq('user_id', USER_ID)
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const id = searchParams.get('id')

  if (!id) {
    // 전체 삭제
    const { error } = await supabase
      .from('knowledge')
      .delete()
      .eq('user_id', USER_ID)
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ success: true })
  }

  const { error } = await supabase
    .from('knowledge')
    .delete()
    .eq('id', id)
    .eq('user_id', USER_ID)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ success: true })
}

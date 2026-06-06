import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

const USER_ID = 'default'

export async function GET() {
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .eq('user_id', USER_ID)
    .order('created_at', { ascending: true })
    .limit(50)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { role, content } = body

  const { data, error } = await supabase
    .from('messages')
    .insert({ user_id: USER_ID, role, content })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function DELETE() {
  const { error } = await supabase
    .from('messages')
    .delete()
    .eq('user_id', USER_ID)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ success: true })
}

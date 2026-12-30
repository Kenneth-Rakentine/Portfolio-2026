import React, { useState } from 'react'
import { contact } from './content.js'

export default function Contact() {
  const [state, setState] = useState('idle')
  const send = async (e) => {
    e.preventDefault(); const form = e.currentTarget; setState('sending')
    try {
      const { default: emailjs } = await import('emailjs-com')
      await emailjs.sendForm('service_3t6391q', 'template_meax8pn', form, '9S8Wp5Zvs_16-RMIE')
      form.reset(); setState('sent')
    } catch { setState('error') }
  }
  return (
    <form onSubmit={send}>
      <label>Name<input name="user_name" autoComplete="name" required /></label>
      <label>Email<input name="user_email" type="email" autoComplete="email" required /></label>
      <label className="wide">Message<textarea name="message" rows="4" required /></label>
      <button className="main" disabled={state === 'sending'}>{state === 'sending' ? 'Sending' : 'Send message'}</button>
      <p role="status">{state === 'sent' ? 'Message sent. I’ll get back to you soon.' : state === 'error' ? `The message didn’t send. Email ${contact.email} instead.` : ''}</p>
    </form>
  )
}

import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

export default function Landing() {
  const { t } = useTranslation()
  return (
    <main className="mx-auto max-w-xl space-y-4 p-6 text-center">
      <div className="text-8xl">🎡</div>
      <h1 className="text-4xl font-bold">{t('brand')}</h1>
      <p>{t('tagline')}</p>
      <p className="card text-2xl font-bold">{t('price')}</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link className="btn" to="/register">{t('register')}</Link>
        <Link className="btn" to="/login">{t('login')}</Link>
        <Link className="btn" to="/play">{t('childEntry')}</Link>
      </div>
      <p className="text-sm">{t('terms')}</p>
    </main>
  )
}

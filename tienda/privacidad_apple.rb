# «Privacidad de la app» de Soniqus en App Store Connect: no se recoge ningún dato.
# Uso: FASTLANE_ITC_TEAM_ID=51258800 ~/.appstoreconnect/spaceship.sh tienda/privacidad_apple.rb
require 'spaceship'
Spaceship::ConnectAPI.login(use_portal: false, use_tunes: true)
app = Spaceship::ConnectAPI::App.find('cat.nuvola.soniqus')
Spaceship::ConnectAPI::AppDataUsage.all(app_id: app.id, includes: 'category,grouping,purpose,dataProtection', limit: 500).each(&:delete!)
Spaceship::ConnectAPI::AppDataUsage.create(app_id: app.id, app_data_usage_protection_id: 'DATA_NOT_COLLECTED')
st = Spaceship::ConnectAPI::AppDataUsagesPublishState.get(app_id: app.id)
st.publish! unless st.published
puts 'Soniqus: no se recogen datos → publicado'

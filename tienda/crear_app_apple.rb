# Crea la ficha de Soniqus (macOS) en App Store Connect. Uso: ~/.appstoreconnect/spaceship.sh tienda/crear_app_apple.rb
require 'spaceship'
Spaceship::ConnectAPI.login(use_portal: false, use_tunes: true)
app = Spaceship::ConnectAPI::App.find('cat.nuvola.soniqus')
if app
  puts "Ya existe: #{app.id} #{app.name}"
else
  Spaceship::ConnectAPI::App.create(name: 'Soniqus', version_string: '1.26.1127', sku: 'SONIQUS-MAC', primary_locale: 'es-ES',
                                     bundle_id: 'cat.nuvola.soniqus', platforms: ['MAC_OS'])
  app = Spaceship::ConnectAPI::App.find('cat.nuvola.soniqus')
  puts "Creada: #{app.id} #{app.name}"
end

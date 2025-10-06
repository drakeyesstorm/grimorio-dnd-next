module.exports = {
  apps: [{
    name: 'grimorio-dnd-optimized',
    script: 'npm',
    args: 'start',
    cwd: '/home/ubuntu/grimorio-dnd-next',
    instances: 1,
    exec_mode: 'fork',
    
    // Configurações de performance
    max_memory_restart: '200M',
    node_args: '--max-old-space-size=256',
    
    // Configurações de ambiente
    env: {
      NODE_ENV: 'production',
      PORT: 3000,
      NEXT_TELEMETRY_DISABLED: 1
    },
    
    // Configurações de logs
    log_file: '/home/ubuntu/.pm2/logs/grimorio-dnd-combined.log',
    out_file: '/home/ubuntu/.pm2/logs/grimorio-dnd-out.log',
    error_file: '/home/ubuntu/.pm2/logs/grimorio-dnd-error.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    
    // Configurações de restart
    watch: false,
    ignore_watch: ['node_modules', '.next', 'logs'],
    restart_delay: 4000,
    
    // Configurações de monitoramento
    min_uptime: '10s',
    max_restarts: 10,
    
    // Configurações de cluster (se necessário)
    // instances: 'max',
    // exec_mode: 'cluster',
    
    // Configurações de graceful shutdown
    kill_timeout: 5000,
    wait_ready: true,
    listen_timeout: 3000,
    
    // Configurações de saúde
    health_check_grace_period: 3000,
    
    // Configurações de merge logs
    merge_logs: true,
    
    // Configurações de autorestart
    autorestart: true,
    
    // Configurações de cron restart (opcional - reinicia diariamente às 3h)
    cron_restart: '0 3 * * *',
    
    // Configurações de source map (para debugging se necessário)
    source_map_support: false,
    
    // Configurações de time
    time: true
  }]
};

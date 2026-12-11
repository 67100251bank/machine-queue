#!/bin/bash
# เปิดเซิร์ฟเวอร์ แล้วเปิดหน้าโปรแกรมในเบราว์เซอร์ของ Windows
cd "$(dirname "$0")"
[ -d node_modules ] || npm install
(sleep 3; explorer.exe http://localhost:3000) &
npm start

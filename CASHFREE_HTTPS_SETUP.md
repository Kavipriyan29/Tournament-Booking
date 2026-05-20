# Cashfree HTTPS Setup Guide

## Problem
Cashfree sandbox requires HTTPS URLs, but you're running on `http://localhost:3000`.

## Solution Options

### Option 1: Use ngrok (Recommended)
1. **Install ngrok**: `winget install ngrok.ngrok`
2. **Get auth token**: Sign up at https://ngrok.com/
3. **Configure**: `ngrok config add-authtoken YOUR_TOKEN`
4. **Start tunnel**: `ngrok http 3000`
5. **Use HTTPS URL**: Copy the `https://` URL from ngrok output

### Option 2: Use localhost.run
1. **Install**: `npm install -g localhost-run`
2. **Start**: `localhost-run --port 3000`
3. **Use HTTPS URL**: Copy the provided URL

### Option 3: Use serveo.net
1. **SSH tunnel**: `ssh -R 80:localhost:3000 serveo.net`
2. **Use HTTPS URL**: Copy the provided URL

## Current Status
- ✅ ngrok installed
- ❌ Auth token needed
- ❌ Tunnel not running

## Next Steps
1. **Get ngrok auth token**:
   - Go to https://ngrok.com/
   - Sign up/login
   - Copy your auth token
   - Run: `ngrok config add-authtoken YOUR_TOKEN`

2. **Start tunnel**:
   ```bash
   ngrok http 3000
   ```

3. **Copy HTTPS URL**:
   - Look for `https://xxxxx.ngrok.io` in the output
   - Use this URL in Cashfree dashboard

4. **Update Cashfree settings**:
   - Return URL: `https://xxxxx.ngrok.io/payment-success`
   - Webhook URL: `https://xxxxx.ngrok.io/api/payments/webhook`

## Alternative: Use Vercel/Netlify
If ngrok doesn't work, deploy to Vercel/Netlify for HTTPS:
1. **Deploy frontend**: `vercel --prod`
2. **Use production URL**: `https://your-app.vercel.app`
3. **Update Cashfree**: Use production URL

## Testing
1. **Start servers**:
   ```bash
   # Terminal 1: Backend
   cd backend && npm start
   
   # Terminal 2: Frontend  
   cd frontend && npm start
   
   # Terminal 3: ngrok
   ngrok http 3000
   ```

2. **Test HTTPS URL**: Visit the ngrok URL in browser
3. **Update Cashfree**: Use the HTTPS URL in dashboard
4. **Test payment**: Try a test payment flow

## Troubleshooting
- **ngrok not working**: Try localhost.run or serveo.net
- **Port conflicts**: Use different ports
- **Auth issues**: Check ngrok auth token
- **HTTPS issues**: Ensure tunnel is running

## Example ngrok output
```
Session Status                online
Account                       your-email@example.com
Version                       3.3.1
Region                        United States (us)
Web Interface                 http://127.0.0.1:4040
Forwarding                    https://abc123.ngrok.io -> http://localhost:3000
```

Use: `https://abc123.ngrok.io` in Cashfree dashboard

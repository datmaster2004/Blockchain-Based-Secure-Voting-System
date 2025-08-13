import * as fs from 'fs';
import * as path from 'path';
import { Wallets } from 'fabric-network';

async function setupWallet() {
  try {
    const walletPath = path.join(process.cwd(), 'wallet');
    const cryptoPath = path.join(process.cwd(), '../blockchain/crypto-config');
    const adminMspPath = path.join(cryptoPath, 'peerOrganizations/org1.example.com/peers/peer0.org1.example.com/msp');

    // Kiểm tra các file tồn tại
    const requiredFiles = [
      path.join(adminMspPath, 'signcerts/cert.pem'),
      path.join(adminMspPath, 'keystore/priv_sk')
    ];

    requiredFiles.forEach(file => {
      if (!fs.existsSync(file)) {
        throw new Error(`File not found: ${file}`);
      }
      if (fs.statSync(file).isDirectory()) {
        throw new Error(`Expected file but found directory: ${file}`);
      }
    });

    // Lấy file private key (xử lý trường hợp tên file có thể thay đổi)
    const keystorePath = path.join(adminMspPath, 'keystore');
    const privKeyFile = fs.readdirSync(keystorePath).find(f => f.endsWith('_sk'));
    if (!privKeyFile) {
      throw new Error('Private key file not found in keystore');
    }

    const identity = {
      credentials: {
        certificate: fs.readFileSync(path.join(adminMspPath, 'signcerts/cert.pem')),
        privateKey: fs.readFileSync(path.join(keystorePath, privKeyFile))
      },
      mspId: 'Org1MSP',
      type: 'X.509'
    };

    const wallet = await Wallets.newFileSystemWallet(walletPath);
    await wallet.put('admin', identity);
    console.log('✅ Admin identity added to wallet successfully');
  } catch (error) {
    console.error('❌ Failed to setup wallet:', error.message);
    console.error('Stack:', error.stack);
    process.exit(1);
  }
}

setupWallet();
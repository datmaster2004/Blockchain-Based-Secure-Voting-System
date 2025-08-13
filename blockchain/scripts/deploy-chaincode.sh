#!/bin/bash

# Exit on first error
set -e

# Package chaincode
echo "Packaging chaincode..."
docker exec cli peer lifecycle chaincode package voting.tar.gz --path /opt/gopath/src/github.com/chaincode/go --lang golang --label voting_1.0

# Install chaincode
echo "Installing chaincode on peer0.org1.example.com..."
docker exec cli peer lifecycle chaincode install voting.tar.gz

# Approve chaincode
echo "Approving chaincode..."
docker exec cli peer lifecycle chaincode approveformyorg -o orderer.example.com:7050 --channelID mychannel --name voting --version 1.0 --init-required --package-id $(docker exec cli peer lifecycle chaincode queryinstalled | grep -oP 'Package ID: \K.*(?=, Label: voting_1.0)') --sequence 1 --tls true --cafile /opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/ordererOrganizations/example.com/orderers/orderer.example.com/msp/tlscacerts/tlsca.example.com-cert.pem

# Commit chaincode
echo "Committing chaincode..."
docker exec cli peer lifecycle chaincode commit -o orderer.example.com:7050 --channelID mychannel --name voting --version 1.0 --sequence 1 --init-required --tls true --cafile /opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/ordererOrganizations/example.com/orderers/orderer.example.com/msp/tlscacerts/tlsca.example.com-cert.pem --peerAddresses peer0.org1.example.com:7051 --tlsRootCertFiles /opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/peerOrganizations/org1.example.com/peers/peer0.org1.example.com/tls/ca.crt

# Initialize chaincode
echo "Initializing chaincode..."
docker exec cli peer chaincode invoke -o orderer.example.com:7050 --channelID mychannel --name voting --isInit -c '{"Args":["InitLedger"]}' --tls true --cafile /opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/ordererOrganizations/example.com/orderers/orderer.example.com/msp/tlscacerts/tlsca.example.com-cert.pem --peerAddresses peer0.org1.example.com:7051 --tlsRootCertFiles /opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/peerOrganizations/org1.example.com/peers/peer0.org1.example.com/tls/ca.crt

echo "Chaincode deployed successfully!"
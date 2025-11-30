const { ethers } = require("hardhat");
const fs = require('fs');
const path = require('path');

async function main() {
  console.log("🚀 BẮT ĐẦU DEPLOY HỆ THỐNG FULL (CAMPAIGN + EVENT + COIN + NFT)...\n");

  // 1. Lấy thông tin người deploy
  const [deployer] = await ethers.getSigners();
  console.log("📋 Thông tin Deployer:");
  console.log("   Địa chỉ:", deployer.address);
  console.log("   Balance:", ethers.formatEther(await ethers.provider.getBalance(deployer.address)), "ETH");
  console.log("-".repeat(50));

  try {
    // ====================================================
    // PHẦN 1: DEPLOY CÁC CONTRACT
    // ====================================================

    // 1.1 Deploy CampaignFactory (Cũ)
    console.log("\n📦 [1/4] Deploying CampaignFactory...");
    const CampaignFactory = await ethers.getContractFactory("CampaignFactory");
    const campaignFactory = await CampaignFactory.deploy();
    await campaignFactory.waitForDeployment();
    const campaignFactoryAddress = await campaignFactory.getAddress();
    console.log("   ✅ CampaignFactory deployed tại:", campaignFactoryAddress);

    // 1.2 Deploy VolunteerCoin (MỚI)
    console.log("\n📦 [2/4] Deploying VolunteerCoin...");
    const VolunteerCoin = await ethers.getContractFactory("VolunteerCoin");
    const coin = await VolunteerCoin.deploy();
    await coin.waitForDeployment();
    const coinAddress = await coin.getAddress();
    console.log("   ✅ VolunteerCoin deployed tại:", coinAddress);

    // 1.3 Deploy VolunteerNFT (MỚI)
    console.log("\n📦 [3/4] Deploying VolunteerNFT...");
    const VolunteerNFT = await ethers.getContractFactory("VolunteerNFT");
    const nft = await VolunteerNFT.deploy();
    await nft.waitForDeployment();
    const nftAddress = await nft.getAddress();
    console.log("   ✅ VolunteerNFT deployed tại:", nftAddress);

    // 1.4 Deploy VolunteerEventFactory (MỚI - Có tích hợp Coin & NFT)
    console.log("\n📦 [4/4] Deploying VolunteerEventFactory...");
    const VolunteerEventFactory = await ethers.getContractFactory("VolunteerEventFactory");
    // Truyền địa chỉ Coin và NFT vào Constructor
    const eventFactory = await VolunteerEventFactory.deploy(coinAddress, nftAddress);
    await eventFactory.waitForDeployment();
    const eventFactoryAddress = await eventFactory.getAddress();
    console.log("   ✅ VolunteerEventFactory deployed tại:", eventFactoryAddress);

    // ====================================================
    // PHẦN 2: TẠO DỮ LIỆU MẪU (TESTING)
    // ====================================================
    // Biến môi trường để bật/tắt tạo mẫu (Mặc định là true cho tiện test)
    const createSample = process.env.CREATE_SAMPLE !== "false"; 

    if (createSample) {
      console.log("\n🎯 Đang tạo dữ liệu mẫu để test...");

      // A. Tạo 1 Campaign mẫu
      try {
        const tx = await campaignFactory.createCampaign(
          deployer.address,
          ethers.parseEther("5"), // Mục tiêu 5 ETH
          30 * 24 * 60 * 60 // 30 ngày
        );
        await tx.wait();
        console.log("   👉 Đã tạo 1 Campaign mẫu.");
      } catch (err) {
        console.log("   ⚠️ Lỗi tạo Campaign mẫu:", err.message);
      }

      // B. Tạo 1 Event mẫu
      try {
        const currentTimestamp = Math.floor(Date.now() / 1000);
        const txEvent = await eventFactory.createEvent(
          "Dọn rác bãi biển Vũng Tàu", 
          "Sự kiện làm sạch môi trường biển, cần 50 tình nguyện viên nhiệt huyết. Có phần thưởng Coin và NFT cho người xuất sắc!", 
          "Bãi Sau, Vũng Tàu", 
          currentTimestamp + 86400, // Bắt đầu ngày mai
          50 // Max 50 người
        );
        const receipt = await txEvent.wait(); // Chờ giao dịch xong
        console.log("   👉 Đã tạo 1 Event mẫu.");

        // C. Nạp tiền vào Event mẫu (Để test trả thưởng)
        // Lấy địa chỉ Event vừa tạo từ logs
        // Cách đơn giản: Lấy danh sách events từ factory
        const events = await eventFactory.getDeployedEvents();
        const lastEventAddress = events[events.length - 1];

        if (lastEventAddress) {
          // Chuyển 1000 Coin vào Event này để làm quỹ thưởng
          const fundAmount = ethers.parseEther("1000");
          const fundTx = await coin.transfer(lastEventAddress, fundAmount);
          await fundTx.wait();
          console.log(`   💰 Đã nạp 1000 VLC vào Event mẫu (${lastEventAddress})`);
        }

      } catch (err) {
        console.log("   ⚠️ Lỗi tạo Event mẫu:", err.message);
      }
    }

    // ====================================================
    // PHẦN 3: LƯU THÔNG TIN (JSON)
    // ====================================================
    console.log("\n💾 Đang lưu thông tin deployment...");

    const deploymentInfo = {
      network: (await ethers.provider.getNetwork()).name,
      chainId: (await ethers.provider.getNetwork()).chainId.toString(),
      contracts: {
        CampaignFactory: campaignFactoryAddress,
        VolunteerCoin: coinAddress,
        VolunteerNFT: nftAddress,
        VolunteerEventFactory: eventFactoryAddress
      },
      timestamp: new Date().toISOString()
    };

    const deployDir = path.join(__dirname, '..', 'deployments');
    if (!fs.existsSync(deployDir)) {
      fs.mkdirSync(deployDir, { recursive: true });
    }
    
    const deploymentFile = path.join(deployDir, 'deployment-info.json');
    fs.writeFileSync(deploymentFile, JSON.stringify(deploymentInfo, null, 2));
    
    console.log("   📄 Đã lưu file:", deploymentFile);

    console.log("\n🎉 DEPLOY HOÀN TẤT!");
    console.log("=" .repeat(50));
    console.log("👉 Đừng quên cập nhật frontend/src/utils/constants.js với các địa chỉ trên!");

  } catch (error) {
    console.error("\n❌ LỖI FATAL:", error);
    process.exit(1);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
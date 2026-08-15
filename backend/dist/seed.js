"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const db_1 = __importDefault(require("./db"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
async function main() {
    console.log('Cleaning VAYU Database...');
    // Clean all tables to allow idempotent seeding
    await db_1.default.emissionsHistory.deleteMany();
    await db_1.default.ledgerEntry.deleteMany();
    await db_1.default.facility.deleteMany();
    await db_1.default.organization.deleteMany();
    await db_1.default.tradingAsset.deleteMany();
    await db_1.default.wallet.deleteMany();
    await db_1.default.multiSigTx.deleteMany();
    await db_1.default.copilotMessage.deleteMany();
    await db_1.default.report.deleteMany();
    await db_1.default.milestone.deleteMany();
    await db_1.default.notification.deleteMany();
    await db_1.default.apiKey.deleteMany();
    await db_1.default.user.deleteMany();
    console.log('Seeding VAYU Database...');
    // 1. Create default administrator
    const email = 'admin@vayu.com';
    const passwordHash = await bcryptjs_1.default.hash('password123', 10);
    const user = await db_1.default.user.create({
        data: {
            email,
            passwordHash,
            name: 'V. KHANNA',
            role: 'Administrator',
            onboardingStep: 'COMPLETED',
        },
    });
    // 2. Create organization for the admin
    const org = await db_1.default.organization.create({
        data: {
            userId: user.id,
            entityName: 'Carbon Intelligence Registry India',
            tradingName: 'CIRI',
            gstin: '22AAAAA0000A1Z5',
            industry: 'technology',
            addressLine1: 'Ministry of Environment, Forest and Climate Change',
            addressLine2: 'Indira Paryavaran Bhawan, Jor Bagh Road',
            city: 'New Delhi',
            state: 'DL',
            zip: '110003',
            country: 'IN',
        },
    });
    // 3. Create initial facilities
    const facilityData = [
        {
            facilityId: 'AS-8492',
            name: 'Angul Smelter',
            type: 'Primary Aluminum Production',
            location: 'Odisha, India',
            coordinates: '20.84, 85.15',
            industrialSector: 'cement',
            baselineEmissions: 1500000,
            efficiency: 96.8,
            carbonIntensity: 1.45,
            status: 'ACTIVE',
        },
        {
            facilityId: 'JW-1104',
            name: 'Jamshedpur Works',
            type: 'Integrated Steel Plant',
            location: 'Jharkhand, India',
            coordinates: '22.80, 86.20',
            industrialSector: 'steel',
            baselineEmissions: 4200000,
            efficiency: 91.4,
            carbonIntensity: 2.10,
            status: 'ACTIVE',
        },
        {
            facilityId: 'DC-3921',
            name: 'Dahej Complex',
            type: 'Petrochemical Refinery',
            location: 'Gujarat, India',
            coordinates: '21.72, 72.58',
            industrialSector: 'chem',
            baselineEmissions: 2800000,
            efficiency: 88.5,
            carbonIntensity: 1.98,
            status: 'MAINTENANCE',
        },
    ];
    const facilities = [];
    for (const item of facilityData) {
        const facility = await db_1.default.facility.create({
            data: {
                organizationId: org.id,
                facilityId: item.facilityId,
                name: item.name,
                type: item.type,
                location: item.location,
                coordinates: item.coordinates,
                industrialSector: item.industrialSector,
                baselineEmissions: item.baselineEmissions,
                efficiency: item.efficiency,
                carbonIntensity: item.carbonIntensity,
                status: item.status,
            },
        });
        facilities.push(facility);
    }
    // 4. Seed system ledger entries
    await db_1.default.ledgerEntry.createMany({
        data: [
            {
                userId: user.id,
                title: 'Credit Transfer initiated',
                txnId: 'TXN-9982-A4',
                category: 'TRANSFER',
                status: 'SUCCESS',
            },
            {
                userId: user.id,
                title: 'Sensor array offline',
                txnId: 'NODE-ZULU-7',
                category: 'SENSOR',
                status: 'ERROR',
            },
            {
                userId: user.id,
                title: 'Batch verification complete',
                txnId: 'AUDIT-2023-Q4',
                category: 'AUDIT',
                status: 'SUCCESS',
            },
            {
                userId: user.id,
                title: 'Routine maintenance',
                txnId: 'SYS-MAINT',
                category: 'MAINTENANCE',
                status: 'INFO',
            },
        ],
    });
    // 5. Seed historical emissions trajectory
    const jWorks = facilities.find(f => f.facilityId === 'JW-1104');
    await db_1.default.emissionsHistory.createMany({
        data: [
            { facilityId: jWorks.id, timestamp: new Date('2020-01-01'), emissions: 4.8, offsets: 1.2 },
            { facilityId: jWorks.id, timestamp: new Date('2022-01-01'), emissions: 4.5, offsets: 1.4 },
            { facilityId: jWorks.id, timestamp: new Date('2024-01-01'), emissions: 4.2, offsets: 1.8 },
            { facilityId: jWorks.id, timestamp: new Date('2026-01-01'), emissions: 3.9, offsets: 2.1 },
            { facilityId: jWorks.id, timestamp: new Date('2028-01-01'), emissions: 3.4, offsets: 2.5 },
            { facilityId: jWorks.id, timestamp: new Date('2030-01-01'), emissions: 2.8, offsets: 3.0 },
        ],
    });
    // 6. Seed Trading Assets
    await db_1.default.tradingAsset.create({
        data: {
            symbol: 'VCC-2024',
            name: 'VCC-2024 (DAC)',
            description: 'Direct Air Capture - Permanent Removal Guarantee',
            lastPrice: 48.50,
            changePercent: 2.4,
            high24h: 49.20,
            low24h: 47.10,
            volume24h: 1250,
            availableSupply: 45000,
            totalSupply: 100000,
            isin: 'VAYU89324021',
            methodology: 'ISO 14064-2:2019',
            durability: '1000+ Years',
            registry: 'Puro.earth',
            vintage: '2024',
            location: 'Hellisheiði, Iceland',
            projectDetail: 'Geothermally powered Direct Air Capture (DAC) facility. CO2 is captured from the atmosphere and injected deep underground where it mineralizes, offering permanent geological storage.'
        }
    });
    await db_1.default.tradingAsset.create({
        data: {
            symbol: 'VNC',
            name: 'VNC / USD',
            description: 'Verified Nature Carbon',
            lastPrice: 42.85,
            changePercent: -1.2,
            high24h: 45.20,
            low24h: 41.10,
            volume24h: 1200000,
            availableSupply: 320000,
            totalSupply: 500000,
            isin: 'VAYU11223344',
            methodology: 'Verra VM0007',
            durability: '100+ Years',
            registry: 'Verra',
            vintage: '2023',
            location: 'Odisha, India',
            projectDetail: 'A forestry conservation project aiming to prevent deforestation and restore native woodlands in the Western Ghats.'
        }
    });
    // 7. Seed Wallets
    await db_1.default.wallet.create({
        data: {
            address: '0x7F5A893240213B9A',
            name: 'Cold Storage (VCU)',
            assetSymbol: 'VCU',
            balance: 8500000,
            signaturesRequired: 3,
            signaturesTotal: 5,
            status: 'Secured'
        }
    });
    await db_1.default.wallet.create({
        data: {
            address: '0x2A113840219C4F8D',
            name: 'Hot Wallet (Trading)',
            assetSymbol: 'VCU',
            balance: 1200000,
            signaturesRequired: 2,
            signaturesTotal: 3,
            status: 'Active'
        }
    });
    await db_1.default.wallet.create({
        data: {
            address: '0x9D523840211E524A',
            name: 'Treasury (USDC)',
            assetSymbol: 'USDC',
            balance: 150000000,
            signaturesRequired: 4,
            signaturesTotal: 5,
            status: 'Secured'
        }
    });
    // 8. Seed MultiSigTx
    await db_1.default.multiSigTx.create({
        data: {
            walletId: '0x7F5A893240213B9A',
            title: 'Transfer 50,000 VCU to Trading Hot Wallet',
            hash: '0x4a7e92bc4911d9f8',
            initiatedBy: 'Risk Mgmt',
            signaturesSigned: 1,
            signaturesRequired: 3,
            status: 'PENDING'
        }
    });
    // 9. Seed Copilot Messages
    await db_1.default.copilotMessage.create({
        data: {
            sender: 'USER',
            text: 'Analyze the emissions variance for the European manufacturing facilities in Q3 vs Q2, highlighting key drivers for the increase.'
        }
    });
    await db_1.default.copilotMessage.create({
        data: {
            sender: 'COPILOT',
            text: "I've analyzed the Q3 telemetry data for European manufacturing facilities compared to Q2. Overall Scope 1 & 2 emissions increased by 14.2% (3,450 tCO2e).\n\nThe primary drivers for this variance are:\n\n* **Frankfurt Facility (Scope 1):** +1,200 tCO2e. Unexpected maintenance on primary HVAC systems forced a temporary shift to diesel backup generators for 72 hours.\n* **Milan Facility (Scope 2):** +1,850 tCO2e. Increased production output (+22%) to meet seasonal demand, coupled with a shift in the local grid energy mix (lower renewable percentage during August)."
        }
    });
    // 10. Seed Reports
    await db_1.default.report.createMany({
        data: [
            {
                name: 'Q3 Emissions Summary',
                docId: 'REP-2023-089',
                type: 'Internal',
                date: new Date('2023-10-12'),
                status: 'DRAFT',
                content: `### 1. Executive Summary
This report details the carbon emission metrics for the operational quarter ending September 30, 2024. Despite increased production loads at the primary manufacturing hubs, overall Scope 1 and 2 emissions observed a net decrease of 4.2% relative to Q2. This reduction is primarily attributed to the successful integration of the Phase II kinetic recapture systems at the Alpha plant.

### 2. Sector Variance Analysis
Variances across sectors highlight the differential impact of newly commissioned infrastructure. The most significant deviation from baseline projections occurred in Sector 4, where unexpected thermal inefficiencies necessitated supplementary power draws from non-renewable grid sources.`
            },
            {
                name: 'EU ETS Annual Filing 2023',
                docId: 'REG-2023-012',
                type: 'Regulatory',
                date: new Date('2023-10-10'),
                status: 'REVIEW',
                content: `### EU ETS Compliance Record
Official annual filing detailing audited facility allowances under the EU Emission Trading Scheme. Margin of variance remains within permitted threshold +/- 1.5%. Auditing verification assigned to DNV GL.`
            },
            {
                name: 'ISO 14064 Verification Pack',
                docId: 'AUD-2023-044',
                type: 'Audit Pack',
                date: new Date('2023-10-05'),
                status: 'FINAL',
                content: `### Verification Statement
Audit evidence package compiled under ISO 14064 guidelines. Restructuring logs and verified emissions records confirm complete mapping of Scope 1 & 2 carbon inventory.`
            },
            {
                name: 'Facility C Offset Generation',
                docId: 'REP-2023-088',
                type: 'Internal',
                date: new Date('2023-09-28'),
                status: 'FINAL',
                content: `### Offset Generation Review
Review of internal offset generation activities at Facility C. Real-time telemetry validates biomass cogeneration carbon credits offset capture totals.`
            }
        ]
    });
    // 11. Seed Milestones
    await db_1.default.milestone.createMany({
        data: [
            {
                title: 'Q4 2024 Carbon Emissions Report',
                description: 'Submission of the quarterly emissions data required by the National Carbon Registry. Failure to comply will result in a suspension of trading privileges.',
                category: 'CRITICAL DEADLINE',
                dueDate: new Date('2024-11-15'),
                status: 'CRITICAL',
                assignees: 'AK, JS'
            },
            {
                title: 'Annual Verification Audit Preparation',
                description: 'Gather required documentation for the third-party verification body.',
                category: 'MILESTONE',
                dueDate: new Date('2024-12-01'),
                status: 'UPCOMING',
                assignees: 'VK'
            },
            {
                title: 'VCS Credits Issued for Project Alpha',
                description: '+12,450 tCO2e credited to wallet.',
                category: 'CREDIT ISSUANCE',
                dueDate: new Date('2024-10-12'),
                status: 'PAST',
                assignees: 'System'
            },
            {
                title: 'Revised Methodology for Afforestation',
                description: 'Review the updated guidelines published by the standard body. Affects 2 active projects.',
                category: 'POLICY UPDATE',
                dueDate: new Date('2024-09-28'),
                status: 'PAST',
                assignees: 'VK'
            }
        ]
    });
    // 12. Seed Notifications
    await db_1.default.notification.createMany({
        data: [
            {
                title: 'Data Gap Detected: Facility Alpha',
                description: 'Telemetry sync failed for Zone C sensors. Estimated 2.4t CO2e unaccounted for in current hourly reporting cycle.',
                type: 'Critical',
                status: 'UNREAD',
                createdAt: new Date()
            },
            {
                title: 'Carbon Credit Price Alert',
                description: 'EU ETS benchmark crossed €85.00/t. Your current reserve valuation has increased by +4.2%.',
                type: 'Market',
                status: 'UNREAD',
                createdAt: new Date()
            },
            {
                title: 'Q3 Emissions Report Verified',
                description: 'Third-party auditor has approved the Q3 scope 1 & 2 emissions report. Blockchain hash generated and appended to ledger.',
                type: 'Compliance',
                status: 'UNREAD',
                createdAt: new Date()
            },
            {
                title: 'Scheduled Maintenance Complete',
                description: 'VAYU AI Core updated to v2.4. Expect minor fluctuations in baseline anomaly detection for the next 24 hours.',
                type: 'System',
                status: 'READ',
                createdAt: new Date(Date.now() - 3600000)
            }
        ]
    });
    // 13. Seed API Keys
    await db_1.default.apiKey.createMany({
        data: [
            {
                name: 'Production Scraper',
                keyPreview: 'vayu_prod_****************'
            },
            {
                name: 'Testing Env',
                keyPreview: 'vayu_test_****************'
            }
        ]
    });
    console.log('Database seeded successfully.');
}
main()
    .catch((e) => {
    console.error('Seeding error:', e);
    process.exit(1);
})
    .finally(async () => {
    await db_1.default.$disconnect();
});
